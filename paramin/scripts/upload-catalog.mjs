import { readFile, readdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const BUCKET = "paramin";
const base = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

if (!base || !key) {
  console.error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");
  process.exit(1);
}

const headers = { Authorization: `Bearer ${key}`, apikey: key };

async function ensureBucket() {
  const res = await fetch(`${base}/storage/v1/bucket/${BUCKET}`, { headers });
  if (res.ok) return;
  const created = await fetch(`${base}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true, file_size_limit: 50 * 1024 * 1024, allowed_mime_types: ["application/gzip"] }),
  });
  if (!created.ok) throw new Error(`Création du bucket impossible : ${created.status} ${await created.text()}`);
  console.log(`Bucket « ${BUCKET} » créé (public en lecture).`);
}

async function upload(name, buf) {
  const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${name}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/gzip", "x-upsert": "true", "cache-control": "max-age=300" },
    body: buf,
  });
  if (!res.ok) throw new Error(`Envoi de ${name} impossible : ${res.status} ${await res.text()}`);
  console.log(`${name} envoyé (${(buf.length / 1024 / 1024).toFixed(1)} Mo) : ${base}/storage/v1/object/public/${BUCKET}/${name}`);
}

async function main() {
  await ensureBucket();
  const catalog = await readFile(new URL("../data/catalog.json", import.meta.url));
  JSON.parse(catalog.toString("utf8"));
  await upload("catalog.json.gz", gzipSync(catalog, { level: 9 }));
  const rawDir = new URL("../data/raw/", import.meta.url);
  const raw = {};
  for (const f of (await readdir(rawDir)).filter((x) => x.endsWith(".json"))) raw[f.replace(/\.json$/, "")] = JSON.parse(await readFile(new URL(f, rawDir), "utf8"));
  await upload("raw.json.gz", gzipSync(Buffer.from(JSON.stringify(raw)), { level: 9 }));
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
