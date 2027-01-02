import { readFile, rename, writeFile } from "node:fs/promises";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { pathToFileURL } from "node:url";
import { createJiti } from "jiti";
import sharp from "sharp";

const UA = "Mozilla/5.0 (compatible; ParaminBot/0.1; +https://paramini.tn/a-propos; comparateur de prix parapharmacie Tunisie)";
setDefaultAutoSelectFamilyAttemptTimeout(4000);

const SIDE = 240;
const LIGHT = 236;
const MARGIN = 0.02;

export async function measure(buffer) {
  const { width, height } = await sharp(buffer).metadata();
  if (!width || !height) throw new Error("image illisible");
  const { data, info } = await sharp(buffer).flatten({ background: "#ffffff" }).resize(SIDE, SIDE, { fit: "inside", withoutEnlargement: true }).toColourspace("srgb").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels } = info;
  const dark = (x, y) => {
    const i = (y * w + x) * channels;
    let low = 255;
    for (let c = 0; c < Math.min(3, channels); c++) low = Math.min(low, data[i + c]);
    return low < LIGHT;
  };
  let border = 0;
  for (let x = 0; x < w; x++) border += dark(x, 0) + dark(x, h - 1);
  for (let y = 0; y < h; y++) border += dark(0, y) + dark(w - 1, y);
  if (border > (w + h) * 2 * 0.25) return 0;
  const rows = new Uint16Array(h);
  const cols = new Uint16Array(w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (dark(x, y)) { rows[y]++; cols[x]++; }
  const span = (list) => [list.findIndex((n) => n > 1), list.findLastIndex((n) => n > 1)];
  const [y0, y1] = span(rows);
  const [x0, x1] = span(cols);
  if (x0 < 0 || y0 < 0) return 0;
  const from = (n, size) => Math.max(0, Math.floor((n / size - MARGIN) * 100));
  const to = (n, size) => Math.min(100, Math.ceil(((n + 1) / size + MARGIN) * 100));
  const x = from(x0, w), y = from(y0, h);
  const bw = to(x1, w) - x, bh = to(y1, h) - y;
  if (Math.max((bw / 100) * Math.min(1, w / h), (bh / 100) * Math.min(1, h / w)) > 0.9) return 0;
  return [x, y, bw, bh, Math.round((width / height) * 100)].join(",");
}

export function knownFrames(products) {
  const known = new Map();
  for (const p of products) if (p.frame && p.images?.[p.frame[0]]) known.set(p.images[p.frame[0]], p.frame[1]);
  return known;
}

async function photo(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "image/*" }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(String(res.status));
  if (Number(res.headers.get("content-length")) > 8_000_000) throw new Error("trop lourde");
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const { chooseImages } = createJiti(import.meta.url)("../src/lib/image-choice.ts");
  const option = (name, fallback) => {
    const i = process.argv.indexOf(name);
    return i < 0 ? fallback : Number(process.argv[i + 1]);
  };
  const stop = Date.now() + option("--minutes", 15) * 60_000;
  const limit = option("--limit", 10000);
  const file = new URL("../data/catalog.json", import.meta.url);
  const catalog = JSON.parse(await readFile(file, "utf8"));
  const known = knownFrames(catalog.products);
  try {
    for (const [url, box] of knownFrames(JSON.parse(await readFile(new URL("../data/catalog-prev.json", import.meta.url), "utf8")).products)) known.set(url, box);
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  const waiting = new Map();
  for (const p of catalog.products) {
    const url = chooseImages(p.images.slice(0, 4), p.title)[0];
    const index = p.images.indexOf(url);
    if (index < 0) continue;
    if (known.has(url)) p.frame = [index, known.get(url)];
    else if (p.inStockCount) {
      if (waiting.has(url)) waiting.get(url).targets.push([p, index]);
      else waiting.set(url, { url, rank: p.inStockCount, targets: [[p, index]] });
    }
  }
  const hosts = new Map();
  for (const job of [...waiting.values()].sort((a, b) => b.rank - a.rank).slice(0, limit)) {
    let host;
    try { host = new URL(job.url).host; } catch { continue; }
    if (!hosts.has(host)) hosts.set(host, []);
    hosts.get(host).push(job);
  }
  let done = 0, cropped = 0, failed = 0;
  await Promise.all([...hosts].flatMap(([host, jobs]) => {
    const state = { misses: 0 };
    return [0, 1].map(async () => {
      while (jobs.length && Date.now() < stop && state.misses < 8) {
        const job = jobs.shift();
        try {
          const box = await measure(await photo(job.url));
          for (const [p, index] of job.targets) p.frame = [index, box];
          state.misses = 0;
          done++;
          if (box) cropped++;
        } catch (e) {
          failed++;
          const refused = /^(401|403|429)$/.test(e.message);
          if (state.misses < 8 && (refused || state.misses === 7)) console.log(`${host} : ${refused ? "photos refusées" : "photos inaccessibles"} (${e.cause?.code || e.message}), abandon pour cette nuit`);
          state.misses = refused ? 8 : state.misses + 1;
        }
        await new Promise((r) => setTimeout(r, 100));
      }
    });
  }));
  const pending = new URL("catalog.frames.tmp", file);
  await writeFile(pending, JSON.stringify(catalog));
  await rename(pending, file);
  console.log(`${known.size} cadres déjà connus, ${done} photos mesurées dont ${cropped} à recadrer, ${failed} en échec, ${waiting.size - done} restantes.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
