import { readFile, stat } from "node:fs/promises";

const baseOf = (product) => product.slug.slice(0, -product.id.length - 1);
const offerKey = (offer) => `${offer.shop}|${offer.url}`;

export async function readPrevious(files) {
  const found = [];
  for (const file of files) {
    try {
      found.push({ file, at: (await stat(file)).mtimeMs });
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
  }
  if (!found.length) return null;
  found.sort((a, b) => b.at - a.at);
  const { products, aliases } = JSON.parse(await readFile(found[0].file, "utf8"));
  if (!products?.length) throw new Error("Catalogue précédent vide : les adresses des fiches ne peuvent pas être conservées.");
  return { products, aliases: aliases || {} };
}

export function keepSlugs(products, previous) {
  const known = new Map(previous.products.map((p) => [p.id, p.slug]));
  let kept = 0;
  for (const p of products) {
    const slug = known.get(p.id);
    if (!slug || slug === p.slug || !slug.endsWith(`-${p.id}`)) continue;
    p.slug = slug;
    kept++;
  }
  return kept;
}

export function followMoved(products, aliases, previous) {
  const live = new Map(products.map((p) => [p.id, p]));
  const prefixes = new Set(products.filter((p) => p.id.length === 16).map((p) => p.id.slice(0, 8)));
  const free = (id) => !live.has(id) && !live.has(aliases[id]) && !prefixes.has(id);
  const owner = new Map();
  for (const p of products) for (const o of p.offers) owner.set(offerKey(o), p.id);
  let moved = 0;
  for (const old of previous.products) {
    if (!free(old.id)) continue;
    const votes = new Map();
    for (const o of old.offers) {
      const id = owner.get(offerKey(o));
      if (id) votes.set(id, (votes.get(id) || 0) + 1);
    }
    const [best, second] = [...votes].sort((a, b) => b[1] - a[1]);
    if (!best || best[1] === second?.[1]) continue;
    if (best[1] * 2 <= old.offers.length && baseOf(live.get(best[0])) !== baseOf(old)) continue;
    aliases[old.id] = best[0];
    moved++;
  }
  for (const [from, to] of Object.entries(previous.aliases)) {
    if (!free(from)) continue;
    const target = live.has(to) ? to : aliases[to];
    if (live.has(target)) aliases[from] = target;
  }
  return moved;
}
