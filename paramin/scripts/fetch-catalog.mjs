import { access, mkdir, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

const mode = process.argv[2] || "catalog";
const storage = (process.env.PARAMIN_STORAGE_URL || "").replace(/\/$/, "");
const dataDir = new URL("../data/", import.meta.url);

async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}

async function download(name, attempt = 1) {
  try {
    const res = await fetch(`${storage}/${name}?t=${Date.now()}`, { signal: AbortSignal.timeout(120000) });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) throw new Error(`Téléchargement de ${name} impossible : ${res.status}`);
    return gunzipSync(Buffer.from(await res.arrayBuffer()));
  } catch (e) {
    if (attempt >= 3) throw e;
    await new Promise((r) => setTimeout(r, 3000 * attempt));
    return download(name, attempt + 1);
  }
}

async function main() {
  await mkdir(dataDir, { recursive: true });
  if (mode === "catalog") {
    const target = new URL("catalog.json", dataDir);
    if (!storage) {
      if (await exists(target)) return console.log("PARAMIN_STORAGE_URL absent : catalogue local utilisé.");
      throw new Error("Aucun catalogue : définissez PARAMIN_STORAGE_URL ou lancez npm run refresh.");
    }
    const buf = await download("catalog.json.gz");
    if (!buf) throw new Error("catalog.json.gz introuvable dans le stockage.");
    const parsed = JSON.parse(buf.toString("utf8"));
    if (!parsed.products?.length) throw new Error("Catalogue vide : déploiement annulé.");
    await writeFile(target, buf);
    console.log(`Catalogue téléchargé : ${parsed.products.length} produits, généré le ${parsed.generatedAt}.`);
    return;
  }
  if (mode === "history") {
    if (!storage) return console.log("PARAMIN_STORAGE_URL absent : pas d'historique des prix.");
    const buf = await download("history.json.gz");
    if (!buf) return console.log("Pas encore d'historique des prix.");
    await writeFile(new URL("history.json", dataDir), buf);
    console.log("Historique des prix téléchargé.");
    return;
  }
  if (mode === "previous") {
    if (!storage) throw new Error("PARAMIN_STORAGE_URL est requis.");
    const buf = await download("catalog.json.gz");
    if (!buf) throw new Error("Catalogue précédent introuvable : les adresses des fiches ne peuvent pas être conservées.");
    await writeFile(new URL("catalog-prev.json", dataDir), buf);
    console.log("Catalogue de la veille gardé pour comparer les prix.");
    return;
  }
  if (mode === "raw") {
    if (!storage) throw new Error("PARAMIN_STORAGE_URL est requis.");
    const buf = await download("raw.json.gz");
    if (!buf) return console.log("Pas de données précédentes : premier passage.");
    const raw = JSON.parse(buf.toString("utf8"));
    const rawDir = new URL("raw/", dataDir);
    await mkdir(rawDir, { recursive: true });
    for (const [id, data] of Object.entries(raw)) {
      if (!/^[a-z0-9_-]{1,60}$/i.test(id)) continue;
      await writeFile(new URL(`${id}.json`, rawDir), JSON.stringify(data));
    }
    console.log(`Données précédentes restaurées pour ${Object.keys(raw).length} parapharmacies.`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
