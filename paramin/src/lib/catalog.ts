import { cleanOffers } from "./offer-check.mjs";
import { searchIntent } from "./intent";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

export type Offer = { unverified?:boolean; checkedAt?: string | null; shop: string; price: number; regular: number | null; inStock: boolean; url: string; name: string; gift?: string };
export type Product = {
  id: string;
  slug: string;
  title: string;
  brand: string | null;
  brandSlug: string | null;
  ean: string | null;
  eans?: string[];
  size: string | null;
  category: string;
  images: string[];
  frame?: [number, string | 0];
  minPrice: number | null;
  maxPrice: number | null;
  medianPrice: number | null;
  shopsCount: number;
  inStockCount: number;
  offers: Offer[];
};
export type Shop = { id: string; name: string; url: string; offers: number; crawledAt: string | null };
type Catalog = { shippingReport?: typeof import("../content/shipping-first.json"); generatedAt: string; shops: Shop[]; products: Product[]; aliases?: Record<string, string> };
type Indexed = Catalog & {
  hay: string[];
  bySlug: Map<string, Product>;
  byId: Map<string, Product>;
  byBase: Map<string, Product[]>;
  shopMap: Map<string, Shop>;
  live: Set<string>;
  mtime: number;
  loadedAt?: number;
};

const file = path.join(process.cwd(), "data", "catalog.json");
const g = globalThis as unknown as { __paramin?: Indexed };

export const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const SIZE_WORDS = /\b\d+(?:[.,]\d+)?\s*(?:ml|g|gr|kg|l|cl|caps|capsules|gelules|comprimes|cp|sachets|ampoules)\b/gi;
export function formatFamily(p: Pick<Product,"brandSlug"|"title"|"category">) {
  const title=norm(p.title.replace(SIZE_WORDS," ").replace(/\+/g," plus "));
  return p.brandSlug && title ? [p.brandSlug,p.category,title].join("|") : "";
}

export function liveShops(shops: Pick<Shop, "id" | "offers">[], products: Pick<Product, "offers">[]) {
  const listed = shops.filter((s) => s.offers > 0).map((s) => s.id);
  const checked = new Set<string>();
  for (const p of products) for (const o of p.offers) if (!o.unverified) checked.add(o.shop);
  const live = listed.filter((id) => checked.has(id));
  return new Set(live.length ? live : listed);
}

function empty(): Indexed {
  return { generatedAt: new Date(0).toISOString(), shops: [], products: [], hay: [], bySlug: new Map(), byId: new Map(), byBase: new Map(), shopMap: new Map(), live: new Set(), mtime: 0 };
}

export function reusableIndex(index: {mtime: number; loadedAt?: number}, mtime: number, now: number) {
  if (index.loadedAt === undefined || index.mtime !== mtime) return false;
  const age = now - index.loadedAt;
  return age >= 0 && age < 30 * 60_000;
}

function load(): Indexed {
  let mtime = 0;
  try {
    mtime = statSync(file).mtimeMs;
  } catch {
    return empty();
  }
  if (g.__paramin && reusableIndex(g.__paramin, mtime, Date.now())) return g.__paramin;
  const c = JSON.parse(readFileSync(file, "utf8")) as Catalog;
  c.shops = c.shops.filter(shop => shop.id !== "hygiepara");
  const now=Date.now();
  for (const p of c.products) {
    const measured = p.frame && p.images[p.frame[0]];
    p.images = p.images.filter(url => !/^https?:\/\/(?:www\.)?hygiepara\.com\//i.test(url));
    if (p.frame) {
      const index = measured ? p.images.indexOf(measured) : -1;
      p.frame = index < 0 ? undefined : [index, p.frame[1]];
    }
    const filtered=cleanOffers(p.title,p.offers,now);
    if(filtered===p.offers) continue;
    const stock=filtered.filter((o:Offer)=>o.inStock);
    p.offers=filtered;
    p.shopsCount=filtered.length;
    p.inStockCount=stock.length;
    p.minPrice=stock[0]?.price ?? null;
    p.maxPrice=stock[stock.length-1]?.price ?? null;
    p.medianPrice=stock[Math.floor(stock.length/2)]?.price ?? null;
  }
  c.products=c.products.filter(p=>p.offers.length>0);
  let byBase: Map<string, Product[]> | undefined;
  const byId = new Map(c.products.map((p) => [p.id, p]));
  if (byId.size !== c.products.length) {
    const seen = new Set<string>();
    for (const p of c.products) {
      if (seen.has(p.id)) byId.delete(p.id);
      seen.add(p.id);
    }
  }
  for (const [from, to] of Object.entries(c.aliases || {})) {
    const target = byId.get(to);
    if (target && !byId.has(from)) byId.set(from, target);
  }
  let hay: string[] | undefined;
  const idx: Indexed = {
    ...c,
    get hay() { return hay ??= c.products.map((p) => ` ${indexText(`${p.title} ${p.category} ${p.brand ?? ""} ${p.ean ?? ""} ${(p.eans ?? []).join(" ")}`)} `); },
    bySlug: new Map(c.products.map((p) => [p.slug, p])),
    byId,
    get byBase() {
      if (byBase) return byBase;
      byBase = new Map<string, Product[]>();
      for (const product of c.products) {
        const key = formatFamily(product);
        if (!key) continue;
        const group = byBase.get(key);
        if (group) group.push(product);
        else byBase.set(key, [product]);
      }
      return byBase;
    },
    shopMap: new Map(c.shops.map((s) => [s.id, s])),
    live: liveShops(c.shops, c.products),
    mtime,
    loadedAt: now,
  };
  g.__paramin = idx;
  return idx;
}

export const getCatalog = () => load();
export const getShop = (id: string) => load().shopMap.get(id);
export const getProduct = (slug: string) => load().bySlug.get(slug);
export function resolveProduct(slug: string): { product?: Product; redirect?: string } {
  const exact = load().bySlug.get(slug);
  if (exact) return { product: exact };
  if (slug === "vendome-calm-v-eau-micellaire-3en1-400ml-30448300") {
    const replacement = load().bySlug.get("vendome-calm-v-eau-micellaire-3en1-400ml-97a08a0e");
    if (replacement) return {redirect: replacement.slug};
  }
  const id = slug.match(/-([0-9a-f]{16}|[0-9a-f]{8})$/)?.[1];
  if (id?.length === 8 && !load().byId.has(id)) {
    const matches = load().products.filter(p => p.id.length === 16 && p.slug.slice(0, -8) === slug);
    if (matches.length === 1) return { redirect: matches[0].slug };
  }
  const byId = id ? load().byId.get(id) : undefined;
  return byId ? { redirect: byId.slug } : {};
}
export const getProductById = (id: string) => load().byId.get(id);
export const activeShops = () => {
  const c = load();
  return c.shops.filter((s) => c.live.has(s.id));
};

export const CATEGORY_IDS = ["visage", "solaire", "cheveux", "corps", "bebe-maman", "complements", "maquillage", "homme", "minceur", "bucco-dentaire", "parfum", "materiel", "autres"] as const;

export type SortKey = "pertinence" | "prix-asc" | "prix-desc" | "economie";
export type Filters = { q?: string; category?: string; brand?: string; shop?: string; min?: number; max?: number; inStock?: boolean; onlyCompared?: boolean };

export function savings(p: Product) {
  if (p.inStockCount < 2 || p.minPrice == null || p.maxPrice == null || p.maxPrice <= 0) return 0;
  return (p.maxPrice - p.minPrice) / p.maxPrice;
}

export const displayPrice = (p: Product) => p.minPrice ?? p.offers[0]?.price ?? null;

export function pricePerUnit(p: Pick<Product,"size"|"title"|"minPrice">, price = p.minPrice): { value: number; unit: string } | null {
  if (price == null || !Number.isFinite(price) || price <= 0 || !p.size ||
      /\b(?:lot|pack|duo|coffret|offert|kit|trio)\b|\+|\d\s*[x×]\s*\d/i.test(p.title.replace(/spf\s*\d+\+/gi,""))) return null;
  const m = p.size.trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(ml|cl|l|kg|g|u|ampoules|sachets|unites)$/);
  if (!m) return null;
  const qty = Number(m[1].replace(",","."));
  if (!(qty>0) || !Number.isFinite(qty)) return null;
  if (["u","ampoules","sachets","unites"].includes(m[2])) {
    const count = p.title.match(/(?:\b(?:b|bo[iî]te)\s*[/\-]\s*|\bx\s*)(\d+)\b(?!\s*(?:ml|g|mg)\b)|\b(\d+)\s*(?:u|unités?|unites?|gélules?|gelules?|sachets?|ampoules?|comprimés?|comprimes?|capsules?|pièces?|lingettes?|couches?|patchs?)\b/i);
    return qty>1 && Number(count?.[1] ?? count?.[2])===qty ? {value:price/qty,unit:"u"} : null;
  }
  const factor = ({cl:10,l:1000,kg:1000} as Record<string,number>)[m[2]] ?? 1;
  return {value:price*100/(qty*factor), unit:m[2].endsWith("g") ? "g" : "ml"};
}

const vocabulary = new Map([
  ["سيرافي","cerave"], ["سيرافى","cerave"], ["شامبو","shamp"], ["واقي شمس","solaire"], ["بيودارما","bioderma"], ["ecran chames","solaire"],
  ["ecrant","solaire"], ["ekran","solaire"], ["sunblock","solaire"],
  ["ch3ar cheye7","cheveux sec"], ["ch3ar yti7","chute cheveux"], ["tas9ot cha3r","chute cheveux"],
  ["cha3r","cheveux"], ["wejh","visage"], ["wajh","visage"], ["bichra dehnia","peau grasse"],
  ["تساقط الشعر","chute cheveux"], ["شعري يطيح","chute cheveux"],
  ["كريم وجه","creme visage"], ["شامبوان","shamp"], ["لاروش بوزاي","la roche posay"],
  ["ceravae","cerave"], ["ceravee","cerave"], ["bioderam","bioderma"], ["la rocheposay","la roche posay"],
  ["للشعر الجاف", "cheveux sec"], ["شعر جاف", "cheveux sec"], ["للشعر", "cheveux"],
  ["للبشرة الدهنية","peau grasse"], ["بشرة دهنية","peau grasse"], ["بشرة جافة","peau seche"],
  ["صابون","savon"], ["زدادة","bebe"], ["كريم شمس","solaire"], ["واقي","solaire"],
  ["champoing","shamp"], ["shampo","shamp"], ["ecran chams","solaire"], ["visaj","visage"],
  ["ecran total", "solaire"], ["ecran solaire", "solaire"],
  ["ايكران","solaire"], ["صن بلوك","solaire"], ["غسول وجه","nettoyant"],
  ["دوكراي","ducray"], ["ايسدين","isdin"], ["سيتافيل","cetaphil"], ["يورياج","uriage"], ["واقي شمسي","solaire"],
  ["واقي شمس", "solaire"], ["واقي الشمس", "solaire"], ["كريم مرطب", "creme hydrat"], ["غسول الوجه", "nettoyant"],
  ["فيتامين سي", "vitamine c"], ["شامبو", "shamp"], ["شعر", "cheveux"],
  ["ch3ar", "cheveux"], ["سيرافي", "cerave"], ["لاروش", "la roche"], ["لاروش بوزيه", "la roche posay"],
  ["بيوديرما", "bioderma"], ["فيشي", "vichy"], ["افين", "avene"], ["مرطب", "hydrat"],
  ["شمس", "solaire"], ["سيروم", "serum"], ["كريم", "creme"], ["cerav", "cerave"], ["biodrema", "bioderma"]
]);

function indexText(input: string) {
  return input.normalize("NFKD").toLowerCase().replace(/[\p{M}ـ]/gu, "")
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
    .replace(/[^\p{L}\d]+/gu, " ").trim();
}

export function searchText(input: string) {
  const words = indexText(input).split(/\s+/);
  const result: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const pair = vocabulary.get(words[i] + " " + words[i + 1]);
    result.push(pair ?? vocabulary.get(words[i]) ?? words[i]);
    if (pair) i++;
  }
  return result.join(" ");
}

const corrections = new WeakMap<Indexed, Map<string,string>>();
const dictionaries = new WeakMap<Indexed, Map<string, number>>();

function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function splitJoined(token:string, words:Map<string,number>) {
  if(!/^[a-z]{7,24}$/.test(token) || words.has(token))return token;
  let match="";
  for(let i=3;i<=token.length-3;i++){
    const left=token.slice(0,i),right=token.slice(i);
    if(left.length===3 && !["gel","svr"].includes(left) || right.length===3 && right!=="gel")continue;
    if((words.get(left)??0)<12 || (words.get(right)??0)<12)continue;
    if(match)return token;
    match=left+" "+right;
  }
  return match||token;
}

function queryTokens(c: Indexed, query: string) {
  const tokens = searchText(query).split(" ").filter(Boolean);
  if (!tokens.some(word => /^[a-z]{5,24}$/.test(word))) return tokens;
  let dictionary = dictionaries.get(c);
  if (!dictionary) {
    dictionary = new Map<string, number>();
    for (const title of c.hay) {
      for (const word of title.split(" ")) {
        if (word==="gel" || word==="svr" || /^[a-z]{4,25}$/.test(word)) dictionary.set(word, (dictionary.get(word) ?? 0) + 1);
      }
    }
    dictionaries.set(c, dictionary);
  }
  const words = dictionary;
  let cache=corrections.get(c);
  if(!cache) { cache=new Map(); corrections.set(c,cache); }
  return tokens.map(token => {
    if (!/^[a-z]{5,24}$/.test(token) || words.has(token)) return token;
    if(cache.has(token)) return cache.get(token)!;
    let candidate = splitJoined(token,words);
    let frequency = 1;
    for (const [word, count] of words) {
      if (word.includes(token)) { candidate=token; break; }
      if (!candidate.includes(" ") && count > frequency && oneEdit(token, word)) {
        candidate = word;
        frequency = count;
      }
    }
    if(cache.size>=512)cache.clear();
    cache.set(token,candidate);
    return candidate;
  }).flatMap(t=>t.split(" "));
}

function matchScore(h: string, tokens: string[]) {
  let score = 0;
  for (const t of tokens) {
    if (h.includes(` ${t} `)) score += 30;
    else if (h.includes(` ${t}`)) score += 15;
    else if (t.length >= 4 && h.includes(t)) score += 5;
    else return -1;
  }
  return score;
}

const brandIndexes = new WeakMap<Indexed, Map<string, number[]>>();

function indexesForBrand(c: Indexed, slug: string) {
  let index = brandIndexes.get(c);
  if (!index) {
    index = new Map<string, number[]>();
    for (let i = 0; i < c.products.length; i++) {
      const brand = c.products[i].brandSlug;
      if (!brand) continue;
      const group = index.get(brand);
      if (group) group.push(i);
      else index.set(brand, [i]);
    }
    brandIndexes.set(c, index);
  }
  return index.get(slug) ?? [];
}

export function search(f: Filters & { only?: Set<string>; excluded?: Set<string>; sort?: SortKey; page?: number; perPage?: number; facets?: boolean }) {
  const c = load();
  const intent=searchIntent(f.q||"");
  const tokens = queryTokens(c, intent.q);
  const ceiling=Math.min(f.max??Infinity,intent.max??Infinity);
  const results: { p: Product; score: number }[] = [];
  const facetBrand = new Map<string, { slug: string; name: string; count: number }>();
  const facetCat = new Map<string, number>();
  const facetShop = new Map<string, number>();
  const candidates = !f.facets && f.brand ? indexesForBrand(c, f.brand) : null;
  for (let j = 0; j < (candidates ?? c.products).length; j++) {
    const i = candidates ? candidates[j] : j;
    const p = c.products[i];
    if (f.only && !f.only.has(p.id)) continue;
    if (!f.facets && ((f.category && p.category !== f.category) || (f.brand && p.brandSlug !== f.brand))) continue;
    let score = p.inStockCount * 2 + p.shopsCount;
    if (tokens.length) {
      const s = matchScore(c.hay[i], tokens);
      if (s < 0) continue;
      score += s;
    }
    if (f.onlyCompared && p.inStockCount < 2) continue;
    if ((f.inStock || intent.max!=null || intent.ascending) && p.inStockCount === 0) continue;
    const specific = f.shop ? p.offers.find(o => o.shop === f.shop && o.inStock && o.price > 0) : undefined;
    if (f.shop && (!specific || f.excluded?.has(p.id))) continue;
    const price = specific?.price ?? displayPrice(p) ?? 0;
    if (f.min != null && price < f.min) continue;
    if (price > ceiling) continue;
    const okCat = !f.category || p.category === f.category;
    const okBrand = !f.brand || p.brandSlug === f.brand;
    const okShop = !f.shop || p.offers.some((o) => o.shop === f.shop);
    if (f.facets) {
      if (okBrand && okShop) facetCat.set(p.category, (facetCat.get(p.category) || 0) + 1);
      if (okCat && okShop && p.brandSlug && p.brand) {
        const e = facetBrand.get(p.brandSlug) || { slug: p.brandSlug, name: p.brand, count: 0 };
        e.count++;
        facetBrand.set(p.brandSlug, e);
      }
      if (okCat && okBrand) for (const o of p.offers) if (c.live.has(o.shop)) facetShop.set(o.shop, (facetShop.get(o.shop) || 0) + 1);
    }
    if (!okCat || !okBrand || !okShop) continue;
    results.push({ p, score });
  }
  const price = (p: Product) => f.shop ? p.offers.find(o => o.shop === f.shop && o.inStock && o.price > 0)?.price ?? Infinity : displayPrice(p) ?? Infinity;
  const soldOut = (p: Product) => Number(p.inStockCount === 0);
  const sort = f.sort || (intent.ascending?"prix-asc":"pertinence");
  if (sort === "prix-asc") results.sort((a, b) => soldOut(a.p) - soldOut(b.p) || price(a.p) - price(b.p));
  else if (sort === "prix-desc") results.sort((a, b) => soldOut(a.p) - soldOut(b.p) || price(b.p) - price(a.p));
  else if (sort === "economie") results.sort((a, b) => savings(b.p) - savings(a.p));
  else results.sort((a, b) => b.score - a.score);
  const perPage = f.perPage || 24;
  const total = results.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, f.page || 1), pages);
  return {
    total,
    page,
    pages,
    items: results.slice((page - 1) * perPage, page * perPage).map((r) => r.p),
    facets: {
      brands: [...facetBrand.values()].sort((a, b) => b.count - a.count),
      categories: [...facetCat.entries()].sort((a, b) => b[1] - a[1]),
      shops: [...facetShop.entries()].sort((a, b) => b[1] - a[1]),
    },
  };
}

const suggestions = new WeakMap<Indexed, Map<string, ReturnType<typeof rankSuggestions>>>();

function rankSuggestions(c: Indexed, tokens: string[], max?:number, ascending=false) {
  const scored: { p: Product; s: number }[] = [];
  const hay = c.hay;
  for (let i = 0; i < c.products.length; i++) {
    const score = matchScore(hay[i], tokens);
    if (score < 0) continue;
    const p = c.products[i];
    if((max!=null||ascending) && (p.minPrice==null || p.inStockCount<1 || p.minPrice>(max??Infinity)))continue;
    const s = ascending? -(p.minPrice??Infinity) : score + p.inStockCount * 4 + p.shopsCount * 2;
    if (scored.length === 7 && s <= scored[6].s) continue;
    const index = scored.findIndex(item => item.s < s);
    scored.splice(index < 0 ? scored.length : index, 0, { p, s });
    if (scored.length > 7) scored.pop();
  }
  return scored;
}

export function suggest(q: string, catNames: Record<string, string>) {
  const c = load();
  const intent=searchIntent(q);
  const tokens = queryTokens(c, intent.q);
  if (!tokens.length) return { products: [], brands: [], categories: [] };
  const key = JSON.stringify([tokens,intent.max,intent.ascending]);
  let cache = suggestions.get(c);
  if (!cache) {
    cache = new Map();
    suggestions.set(c, cache);
  }
  let scored = cache.get(key);
  if (!scored) {
    scored = rankSuggestions(c, tokens,intent.max,intent.ascending);
    const oldest = cache.keys().next();
    if (cache.size >= 256 && !oldest.done) cache.delete(oldest.value);
    cache.set(key, scored);
  }
  const nq = tokens.join(" ");
  const brandList = brands().filter((b) => norm(b.name).startsWith(nq) || norm(b.name).includes(` ${nq}`) || (nq.length >= 3 && norm(b.name).includes(nq))).slice(0, 3);
  const categories = Object.entries(catNames)
    .filter(([id, name]) => id !== "autres" && (norm(name).includes(nq) || id.includes(nq)))
    .slice(0, 2)
    .map(([id, name]) => ({ id, name }));
  return {
    products: scored.map(({ p }) => ({ slug: p.slug, title: p.title, brand: p.brand, image: p.images[0] || null, price: displayPrice(p), shops: p.inStockCount || p.shopsCount, inStock: p.inStockCount > 0 })),
    brands: brandList.map((b) => ({ slug: b.slug, name: b.name, count: b.count })),
    categories,
  };
}

export function otherSizes(p: Product, limit = 8) {
  const c = load();
  const key = formatFamily(p);
  if (!key) return [];
  return (c.byBase.get(key) || []).filter((x) => x.id !== p.id && !!x.size && x.size!==p.size).sort((a, b) => b.inStockCount - a.inStockCount).slice(0, limit);
}

export function topDeals(limit = 12, category?: string, brand?: string) {
  return load()
    .products.filter(
      (p) =>
        p.inStockCount >= 3 &&
        p.images.length &&
        (!category || p.category === category) &&
        (!brand || p.brandSlug === brand) &&
        savings(p) >= 0.08 &&
        savings(p) <= 0.5 &&
        p.minPrice != null &&
        p.medianPrice != null &&
        p.minPrice >= p.medianPrice * 0.7 &&
        p.minPrice >= 25 &&
        !/coffret|pack|offert|\+/i.test(p.title),
    )
    .sort((a, b) => b.maxPrice! - b.minPrice! - (a.maxPrice! - a.minPrice!))
    .slice(0, limit);
}

export function popularIn(category: string, limit = 6, exclude: Set<string> = new Set()) {
  return load()
    .products.filter((p) => p.category === category && p.inStockCount >= 3 && p.images.length && !exclude.has(p.id) && !/coffret|pack|offert|\+/i.test(p.title))
    .sort((a, b) => b.inStockCount - a.inStockCount || b.shopsCount - a.shopsCount || savings(b) - savings(a))
    .slice(0, limit);
}

const HERO_BRANDS =["la-roche-posay", "avene", "bioderma", "vichy", "cerave", "uriage", "svr", "nuxe"];

export function heroExamples(limit: number) {
  const c = load();
  const seen = new Set<string>();
  const pick = c.products
    .filter((p) => p.inStockCount >= 4 && p.images.length && p.brandSlug && HERO_BRANDS.includes(p.brandSlug) && savings(p) >= 0.1 && savings(p) <= 0.4 && p.minPrice! >= 40 && !/coffret|pack|offert|\+/i.test(p.title))
    .sort((a, b) => b.inStockCount - a.inStockCount || savings(b) - savings(a));
  const varied = pick.filter((p) => !seen.has(p.brandSlug!) && seen.add(p.brandSlug!));
  return varied.length ? varied.slice(0, limit) : topDeals(1);
}

type BrandCount = { slug: string; name: string; count: number };
const brandCounts = new WeakMap<Indexed, BrandCount[]>();

export function brands() {
  const catalog = load();
  const cached = brandCounts.get(catalog);
  if (cached) return cached.slice();
  const m = new Map<string, BrandCount>();
  for (const p of catalog.products) {
    if (!p.brand || !p.brandSlug) continue;
    const e = m.get(p.brandSlug) || { slug: p.brandSlug, name: p.brand, count: 0 };
    e.count++;
    m.set(p.brandSlug, e);
  }
  const sorted = [...m.values()].sort((a, b) => b.count - a.count);
  brandCounts.set(catalog, sorted);
  return sorted.slice();
}

export function listStats(f: { category?: string; brand?: string }) {
  const c = load();
  const availableShops = new Set<string>();
  let count = 0, compared = 0, gapSum = 0, gapN = 0;
  const wins: Record<string, number> = {};
  let best: Product | null = null;
  for (const p of c.products) {
    if (f.category && p.category !== f.category) continue;
    if (f.brand && p.brandSlug !== f.brand) continue;
    count++;
    if (p.inStockCount >= 2) compared++;
    const st = p.offers.filter((o) => o.inStock);
    for (const o of st) availableShops.add(o.shop);
    if (st.length >= 2 && st[st.length - 1].price > st[0].price) {
      gapSum += savings(p);
      gapN++;
      wins[st[0].shop] = (wins[st[0].shop] || 0) + 1;
      if (p.inStockCount >= 3 && (!best || p.inStockCount > best.inStockCount)) best = p;
    }
  }
  const topShopId = Object.entries(wins).sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    count,
    shops: availableShops.size,
    compared,
    gap: gapN ? Math.round((gapSum / gapN) * 100) : 0,
    topShop: topShopId ? getShop(topShopId)?.name ?? topShopId : null,
    topShopPct: topShopId && gapN ? Math.round((wins[topShopId] / gapN) * 100) : 0,
    popular: best,
  };
}

export const BRAND_CAT_MIN = 4;

export function brandAvailability(slug:string) {
  const c=load();
  const shops=new Set<string>();
  let count=0,min=Infinity;
  for(const i of indexesForBrand(c,slug)){
    const item=c.products[i];
    if(item.minPrice==null)continue;
    count++;
    min=Math.min(min,item.minPrice);
    for(const offer of item.offers)if(offer.inStock)shops.add(offer.shop);
  }
  return {count,shops:shops.size,min:count?min:null};
}

export function brandCategories(brandSlug: string) {
  const m: Record<string, number> = {};
  const compared: Record<string, number> = {};
  const c = load();
  for (const i of indexesForBrand(c, brandSlug)) {
    const category = c.products[i].category;
    if(c.products[i].inStockCount >= 2) compared[category]=(compared[category] || 0)+1;
    if (category !== "autres") m[category] = (m[category] || 0) + 1;
  }
  return Object.entries(m)
    .filter(([cat, n]) => n >= BRAND_CAT_MIN && compared[cat] >= 2)
    .sort((a, b) => b[1] - a[1]);
}

export function brandCategoryCombos() {
  const m = new Map<string, { brand: string; brandName: string; category: string; count: number; compared: number }>();
  for (const p of load().products) {
    if (!p.brandSlug || !p.brand || p.category === "autres") continue;
    const k = `${p.brandSlug}|${p.category}`;
    const e = m.get(k) || { brand: p.brandSlug, brandName: p.brand, category: p.category, count: 0, compared: 0 };
    e.count++;
    if (p.inStockCount >= 2) e.compared++;
    m.set(k, e);
  }
  return [...m.values()].filter((e) => e.count >= BRAND_CAT_MIN && e.compared >= 2);
}

function summarize(c: Indexed) {
  const categories: Record<string, number> = {};
  let compared = 0;
  let total = 0;
  for (const p of c.products) {
    categories[p.category] = (categories[p.category] || 0) + 1;
    if (p.inStockCount < 2) continue;
    compared++;
    total += savings(p);
  }
  const gap = compared ? Math.round((total / compared) * 100) : 0;
  return { categories, stats: { products: c.products.length, compared, shops: c.live.size, gap, generatedAt: c.generatedAt } };
}

const summaries = new WeakMap<Indexed, ReturnType<typeof summarize>>();

function summary() {
  const c = load();
  let result = summaries.get(c);
  if (!result) {
    result = summarize(c);
    summaries.set(c, result);
  }
  return result;
}

export function stats() {
  return { ...summary().stats };
}

export function categoryCounts() {
  return { ...summary().categories };
}

export const fmt = (n: number | null | undefined) => (n == null ? "—" : n.toFixed(3).replace(".", ","));

let menuCache: { at: string; data: Record<string, { count: number; brands: { slug: string; name: string; count: number; combo: boolean }[] }> } | null = null;

export function megaMenu() {
  const c = load();
  if (menuCache && menuCache.at === c.generatedAt) return menuCache.data;
  const combos = new Set(brandCategoryCombos().map((e) => `${e.brand}|${e.category}`));
  const counts = categoryCounts();
  const data: NonNullable<typeof menuCache>["data"] = {};
  for (const cat of CATEGORY_IDS) {
    if (cat === "autres") continue;
    const m = new Map<string, { slug: string; name: string; count: number; combo: boolean }>();
    for (const p of c.products) {
      if (p.category !== cat || !p.brandSlug || !p.brand) continue;
      const e = m.get(p.brandSlug) || { slug: p.brandSlug, name: p.brand, count: 0, combo: combos.has(`${p.brandSlug}|${cat}`) };
      e.count++;
      m.set(p.brandSlug, e);
    }
    data[cat] = { count: counts[cat] || 0, brands: [...m.values()].sort((a, b) => b.count - a.count).slice(0, 6) };
  }
  menuCache = { at: c.generatedAt, data };
  return data;
}

export type Promo = { p: Product; offer: Offer; pct: number };

export function promos(limit = 48, category?: string): Promo[] {
  const out: Promo[] = [];
  for (const p of load().products) {
    if (!p.images.length || (category && p.category !== category)) continue;
    let best: Promo | null = null;
    for (const o of p.offers) {
      if (!o.inStock || !o.regular || o.regular <= o.price * 1.05 || o.regular - o.price < 1) continue;
      const pct = ((o.regular - o.price) * 100) / o.regular;
      if (pct >= 70) continue;
      if (p.minPrice != null && o.price > p.minPrice * 1.02) continue;
      if (!best || pct > best.pct) best = { p, offer: o, pct };
    }
    if (best) out.push(best);
  }
  return out.sort((a, b) => b.p.inStockCount - a.p.inStockCount || b.pct - a.pct).slice(0, limit);
}

const normTitle = (s: string) => ` ${s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

const aisles = new WeakMap<Indexed, Map<RegExp, { all: Product[]; ids: Set<string>; view?: ReturnType<typeof describeAisle> }>>();

function aisle(cat: string, match: RegExp, exclude?: RegExp) {
  const c = load();
  let cache = aisles.get(c);
  if (!cache) aisles.set(c, (cache = new Map()));
  let found = cache.get(match);
  if (!found) {
    const all = c.products.filter((p) => p.category === cat && match.test(normTitle(p.title)) && !(exclude && exclude.test(normTitle(p.title))));
    cache.set(match, (found = { all, ids: new Set(all.map((p) => p.id)) }));
  }
  return found;
}

export const guideIds = (cat: string, match: RegExp, exclude?: RegExp) => aisle(cat, match, exclude).ids;

export function guideProducts(cat: string, match: RegExp, exclude?: RegExp) {
  const found = aisle(cat, match, exclude);
  return (found.view ??= describeAisle(found.all));
}

function describeAisle(all: Product[]) {
  const compared = all.filter((p) => p.inStockCount >= 2 && p.minPrice != null);
  const wins: Record<string, number> = {};
  for (const p of compared) {
    const best = p.offers.find((o) => o.inStock);
    if (best) wins[best.shop] = (wins[best.shop] || 0) + 1;
  }
  const top = Object.entries(wins).sort((a, b) => b[1] - a[1])[0];
  const mins = compared.map((p) => p.minPrice!).sort((a, b) => a - b);
  const items = [...compared].sort((a, b) => b.inStockCount - a.inStockCount || savings(b) - savings(a)).slice(0, 20);
  return {
    count: all.length,
    compared: compared.length,
    items,
    min: mins[0] ?? null,
    max: mins[mins.length - 1] ?? null,
    median: mins.length ? mins[Math.floor(mins.length / 2)] : null,
    topShop: top ? getShop(top[0])?.name ?? top[0] : null,
    topShopPct: top && compared.length ? Math.round((top[1] * 100) / compared.length) : 0,
  };
}

export function demandProducts(list: { ean?: string; q: string }[], limit = 12) {
  const c = load();
  const byEan = new Map<string, Product>();
  for (const p of c.products) if (p.ean) byEan.set(p.ean.replace(/^0+/, ""), p);
  const out: Product[] = [];
  const seen = new Set<string>();
  for (const d of list) {
    let p = d.ean ? byEan.get(d.ean.replace(/^0+/, "")) : undefined;
    if (!p || p.inStockCount < 2) p = search({ q: d.q, perPage: 3, onlyCompared: true }).items.find((x) => x.inStockCount >= 2 && x.images.length);
    if (p && !seen.has(p.id) && p.images.length && p.inStockCount >= 2) {
      seen.add(p.id);
      out.push(p);
    }
    if (out.length >= limit) break;
  }
  return out;
}

export function everydayDeals(limit = 12, category?: string) {
  if (category === "materiel" || category === "autres") return topDeals(limit, category);
  return load()
    .products.filter((p) => p.inStockCount >= 4 && p.images.length && (category ? p.category === category : p.category !== "materiel" && p.category !== "autres") && !/epilat|tondeuse|rasoir|seche[ -]cheveux|lisseur|brosse soufflante|pese|tensiometre|appareil/i.test(p.title.normalize("NFD").replace(/[̀-ͯ]/g, "")) && p.minPrice != null && p.minPrice >= 12 && p.minPrice <= 220 && p.medianPrice != null && p.minPrice >= p.medianPrice * 0.7 && savings(p) >= 0.12 && savings(p) <= 0.5 && !/coffret|pack|offert|\+/i.test(p.title))
    .sort((a, b) => savings(b) * Math.min(b.inStockCount, 12) - savings(a) * Math.min(a.inStockCount, 12))
    .slice(0, limit);
}

export function brandInsight(slug: string) {
  const list = load().products.filter((p) => p.brandSlug === slug);
  const compared = list.filter((p) => p.inStockCount >= 2);
  const top = [...compared].sort((a, b) => b.inStockCount - a.inStockCount || savings(b) - savings(a)).slice(0, 8);
  const wins: Record<string, number> = {};
  const carriers = new Set<string>();
  let n = 0;
  for (const p of list) for (const o of p.offers) if (o.inStock) carriers.add(o.shop);
  for (const p of compared) {
    const st = p.offers.filter((o) => o.inStock);
    if (st[st.length - 1].price <= st[0].price) continue;
    wins[st[0].shop] = (wins[st[0].shop] || 0) + 1;
    n++;
  }
  const winners = Object.entries(wins)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([shop, count]) => ({ shop, name: getShop(shop)?.name ?? shop, count, pct: Math.round((count / n) * 100) }));
  return { top, winners, carriers: carriers.size, compared: compared.length, total: list.length };
}

export function usualSaving(p: Product) {
  if (p.inStockCount < 2 || p.minPrice == null || p.medianPrice == null || p.medianPrice <= p.minPrice) return { dt: 0, pct: 0 };
  const dt = p.medianPrice - p.minPrice;
  return { dt, pct: dt / p.medianPrice };
}

export const fmtSize = (s: string | null) => (s ? s.replace(/^(\d+(?:[.,]\d+)?)(ml|g|l|cl|mg)$/, "$1 $2").replace(/^(\d+)u$/, "$1 u.") : null);

const barcodeIndexes = new WeakMap<Indexed, Map<string, Product>>();

export function findByEan(code: string) {
  const want = code.replace(/\D/g, "").replace(/^0+/, "");
  if (want.length < 8) return null;
  const catalog = load();
  let index = barcodeIndexes.get(catalog);
  if (!index) {
    index = new Map();
    for (const product of catalog.products) {
      for (const value of [product.ean, ...(product.eans ?? [])]) {
        if (!value) continue;
        const key = value.replace(/^0+/, "");
        if ((index.get(key)?.inStockCount ?? -1) < product.inStockCount) index.set(key, product);
      }
    }
    barcodeIndexes.set(catalog, index);
  }
  return index.get(want) ?? null;
}
