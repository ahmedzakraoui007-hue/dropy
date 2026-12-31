import { matchPresentation, incompatibleGroups, plausibleOffers, strictName, LOW_PRICE_RATIO, HIGH_PRICE_RATIO } from "../src/lib/offer-check.mjs";
import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { shops } from "./shops.mjs";
import { followMoved, keepSlugs, readPrevious } from "./stable-urls.mjs";

const rawDir = new URL("../data/raw/", import.meta.url);

export const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " et ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const BRAND_ALIASES = { doppelhertz: "doppelherz", gummyber: "gummybear", pediakid: "pediakids", aevene: "avene", momcosy: "momcozy", bioil: "biooil" };
const BRAND_NAMES = { isdin: "ISDIN", larocheposay: "La Roche-Posay", aderma: "A-Derma", cerave: "CeraVe" };
const PROMO_IMAGE_SHOPS = new Set(["paraessentiel", "pcommepara"]);
const NOT_BRANDS = new Set(["coffret", "coffet", "pack", "promo", "promotion", "nouveaute", "offre", "test", "mlpara", "mlparatunisie", "mapara", "maparatunisie", "lagrandepara", "laparadulac", "parahealth", "tunisiepara", "parashop", "pharmashop"]);
const MAX_OFFER_PRICE = 5000;
const FAKE_EAN_RE = /^(1234567|2\d{12}$|0{4})/;
const httpUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);
const rootHost = (u) => { try { return new URL(u).hostname.replace(/^www\./i, "").toLowerCase(); } catch { return ""; } };

const STOP = new Set(["de", "du", "des", "la", "le", "les", "et", "a", "au", "aux", "pour", "en", "avec", "un", "une", "the", "of", "offert", "offerte", "gratuit", "promo", "prix", "special", "nouveau", "new"]);

const CATEGORIES = [
  ["complements", ["gelule", "comprime", "capsule", "complement alimentaire", "magnesium", "omega", "zinc", "collagene", "sirop", "ampoule buvable", "probiotique", "spiruline", "multivitamine", "gummies", "sticks", "anti arthrosique"]],
  ["materiel", ["tensiometre", "thermometre", "glucometre", "bandelette", "pansement", "seringue", "attelle", "genouillere", "chevillere", "ceinture lombaire", "contention", "nebuliseur", "oxymetre", "masque chirurgical", "pese personne", "amplificateur auditif", "appareil de massage", "protection auditive"]],
  ["solaire", ["spf", "solaire", "anthelios", "photoderm", "ecran", "apres soleil", "autobronz", "bronzage", "sun "]],
  ["bebe-maman", ["bebe", "baby", "enfant", "kids", "maternite", "grossesse", "vergeture", "couche", "biberon", "tetine", "mustela", "liniment", "pediakid", "biolane", "dodie", "cicabebe"]],
  ["bucco-dentaire", ["dentifrice", "brosse a dent", "brosse dent", "bain de bouche", "gingiv", "haleine", "fil dentaire", "interdentaire", "blanchiment dent"]],
  ["cheveux", ["shampo", "cheveu", "capillaire", "apres shampo", "chute", "cuir chevelu", "keratine", "coloration", "anti poux", "poux", "antichute", "phytokeratine", "furterer", "fer a friser", "lisseur"]],
  ["maquillage", ["mascara", "rouge a levre", "fond de teint", "poudre", "eyeliner", "vernis", "gloss", "crayon", "palette", "bb cream", "cc cream", "anticerne", "anti cernes", "blush", "highlighter", "lipstick", "lip oil", "lipliner", "liner", "concealer", "foundation", "sourcil"]],
  ["homme", ["homme", " men ", "for men", "rasage", "barbe", "after shave", "apres rasage"]],
  ["minceur", ["minceur", "cellulite", "drainant", "brule graisse", "ventre plat", "amincissant", "raffermissant corps"]],
  ["parfum", ["parfum", "eau de toilette", "eau de parfum", "brume parfumee", "eau de cologne"]],
  ["corps", ["gel douche", "deodorant", "deo ", "savon", "corps", "lait corporel", "creme mains", "mains", "intime", "huile seche", "huile essentielle", "pied", "pieds", "douche", "bain"]],
  ["visage", ["visage", "serum", "creme", "contour des yeux", "contour yeux", "nettoyant", "micellaire", "demaquillant", "gommage", "masque", "lotion", "tonique", "hydratant", "anti age", "anti rides", "rides", "acne", "imperfection", "peau", "levres", "baume", "fluide", "gel"]],
];

const SHOP_RAYONS = [
  ["bebe-maman", /\b(bebes?|puericulture|mamans?|maternite|grossesse|allaitement|biberons?|tetines?|sucettes?|juvenile|tire laits?|enfants?)\b/],
  ["solaire", /\b(solaires?|bronzants?|autobronzants?|apres soleil)\b/],
  ["bucco-dentaire", /\b(dentaires?|buccodentaires?|dentifrices?|haleine|bains? de bouche|brosses? a dents?)\b/],
  ["cheveux", /\b(cheveux|capillaires?|shampo\w*|colorations?|anti chute)\b/],
  ["maquillage", /\b(maquillage|make up|makeup|rouges? a levres|fonds? de teint|vernis|mascaras?|faux cils)\b/],
  ["complements", /\b(complements?|comp alimentaires?|vitamines?|digestion|transit|sommeil|immunit\w*|immunitaires?|articulations?|magnesium|omega|gelules?)\b/],
  ["materiel", /\b(orthopedi\w*|medical|medicaux|medicales?|appareils?|appareillages?|tensiometres?|glucometres?|pansements?|attelles?|ortheses?|bandelettes?|auto mesure|thermometres?|genouill\w*)\b/],
  ["minceur", /\b(minceur|cellulite|brules?|bruleurs?|coupe faim|ventre plat|amincissants?|draineurs?)\b/],
  ["homme", /\b(rasage|barbes?|apres rasage)\b/],
  ["parfum", /\b(parfums?|eaux? de toilette|parfumerie)\b/],
  ["visage", /\b(visage|anti age|anti rides?|rides?|acne\w*|imperfections?|peaux?|eclat|anti taches|depigmentants?|hydratants?|serums?|masques?|gommages?|nettoyants?|demaquillants?|eaux? thermales?|yeux|levres)\b/],
];
const SHOP_BROAD = [
  ["homme", /\bhommes?\b/],
  ["corps", /\b(corps|hygiene|deodorants?|anti transpirants?|intimes?|mains?|pieds?|douche|bain|huiles? vegetales?|huiles? essentielles?|aromath\w*|epilation)\b/],
];
const INGREDIENTS = /\b(magnesium|omega|zinc|collagene|spiruline|probiotiques?)\b/;
const TOPICAL = /\b(cremes?|serums?|masques?|gel|lotions?|baumes?|mousses?|patchs?|fluides?|huiles?|savons?|emulsions?|laits?|spray)\b/;

export function shopVote(lists) {
  const votes = new Map();
  for (const cats of lists) {
    const text = ` ${(cats || []).map(norm).join(" | ")} `;
    let found = SHOP_RAYONS.filter(([, re]) => re.test(text)).map(([id]) => id);
    if (!found.length) found = SHOP_BROAD.filter(([, re]) => re.test(text)).map(([id]) => id).slice(0, 1);
    for (const id of found) votes.set(id, (votes.get(id) || 0) + 1 / found.length);
  }
  const ranked = [...votes].sort((a, b) => b[1] - a[1]);
  if (!ranked.length) return null;
  const top = ranked.filter(([, n]) => ranked[0][1] - n < 0.01).map(([id]) => id);
  return top.includes("visage") && top.length === 2 && top.includes("bebe-maman") ? "visage" : top[0];
}

export function settleByBrand(products) {
  const brands = new Map();
  for (const p of products) {
    if (!p.brandSlug || p.category === "autres") continue;
    const counts = brands.get(p.brandSlug) || new Map();
    counts.set(p.category, (counts.get(p.category) || 0) + 1);
    brands.set(p.brandSlug, counts);
  }
  let settled = 0;
  for (const p of products) {
    if (p.category !== "autres" || !p.brandSlug) continue;
    const counts = [...(brands.get(p.brandSlug) || [])].sort((a, b) => b[1] - a[1]);
    const total = counts.reduce((n, [, c]) => n + c, 0);
    if (total < 10 || counts[0][1] / total < 0.8) continue;
    p.category = counts[0][0];
    settled++;
  }
  return settled;
}

export function categorize(name, lists = []) {
  const n = ` ${norm(name)} `;
  if (/\bexomega\b/.test(n)) return /\b(visage|paupieres|yeux)\b/.test(n) ? "visage" : "corps";
  if (/\b(soin de nuit|eau thermale|sebiaclear ampoule|ampoule c anti ox)\b/.test(n) && !/\bspf/.test(n)) return "visage";
  if (/\b(spf\s*\d|apres soleil|protection solaire)\b/.test(n)) return "solaire";
  if (/\b(dentifrice|bain de bouche|brossettes? interdentaires?|fil dentaire)\b/.test(n)) return "bucco-dentaire";
  if (/\b(shamp\w*|cuir chevelu|capillaires?|masque cheveux|apres shampoing)\b/.test(n)) return "cheveux";
  if (/\b(gelules?|comprimes?|capsules? a avaler|complement alimentaire|buvables?)\b/.test(n)) return "complements";
  if (/\b(serum visage|eau micellaire|contour des yeux|creme de jour|creme de nuit|demaquillant|serum.*vitamine c|vitamine c.*serum)\b/.test(n)) return "visage";
  if (/\b(orthopediques?|ortheses?|collier cervical|bequilles?|fauteuil roulant|semelles?|poignets? de maintien)\b/.test(n)) return "materiel";
  if (/\b(sucettes?|poussettes?|tire lait|allaitement|anneau de dentition|lait infantile)\b/.test(n)) return "bebe-maman";
  if (/\b(anti transpirant|antitranspirant|lait de toilette corps|creme pieds|gel lavant intime)\b/.test(n)) return "corps";
  if (/\b(eye liner|fard a|rouge a levres|blush|dissolvant|correcteur de teint)\b/.test(n)) return "maquillage";
  const topical = TOPICAL.test(n) && INGREDIENTS.test(n) && !/\bb(t|te)?\s?\d{1,3}\b/.test(n);
  for (const [id, words] of CATEGORIES) if (words.some((w) => n.includes(` ${w}`) && !(topical && INGREDIENTS.test(w)))) return id;
  if (/\b(vitamines?|multivitamines?)\b/.test(n)) return "complements";
  return shopVote(lists) || "autres";
}

const SIZE_RE = /(\d+(?:[.,]\d+)?)\s?(ml|g|gr|l|cl|mg|caps|capsules?|gelules?|comprimes?|cps?|sachets?|ampoules?|unites?|pieces?)\b/;
const COUNT_RE = /\b(?:b|bt|bte|boite(?: de)?|box|x)\s?\/?\s?(\d{1,3})\b/;
const LOOSE_STOP = new Set(["boite", "b", "bt", "bte", "box", "flacon", "tube", "pot", "ml", "g", "unite", "unites", "piece", "pieces", "format", "taille"]);
const soft = (t) => t.replace(/ph/g, "f").replace(/y/g, "i").replace(/(.)\1+/g, "$1").replace(/(?<=\w{3})s$/, "");

const GIFT_WORDS = /\b(offert|offerte|offerts|offertes|cadeau|gratuit|gratuite|mini|minis|doses?|trousse|sac|pochette|echantillons?|travel|format voyage)\b/;
function giftOf(name) {
  const clean = name.replace(/spf\s*\d+\s*\+/gi, "SPF ");
  const sized = /\d\s?(ml|g|gr|gelules?|capsules?|comprimes?)\b/;
  for (const m of clean.matchAll(/\+/g)) {
    const before = norm(clean.slice(0, m.index));
    if (!sized.test(before)) continue;
    const rest = clean.slice(m.index + 1).trim();
    const n = norm(rest);
    if (!n || /-\s?\d+\s?%/.test(rest)) return null;
    const small = n.match(/(\d+(?:[.,]\d+)?)\s?(ml|g|gr)\b/);
    if (!GIFT_WORDS.test(n) && !(small && Number(small[1].replace(",", ".")) <= 15)) return null;
    const label = rest.replace(/\s*\(?\s*(offert|offerte|offerts|offertes|gratuit|gratuite)\s*\)?\s*$/i, "").replace(/[()]/g, "").replace(/\s+/g, " ").trim().slice(0, 70);
    return /[a-zà-ÿ]{3,}/i.test(label) ? label : null;
  }
  return null;
}
const MULTI_RE = /\b(lot de \d|lot \d|\d ?x ?\d+ ?(ml|g)|x ?[2-6]\b|[2-6] ?x\b|duo pack|pack duo|pack de \d)/;

function sizeOf(name) {
  const base = String(name || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/[^a-z0-9.]+/g, " ")
    .replace(/(^|\s)(\d{1,2}) (\d{3})(?=\s?(?:ml|g|mg|l)\b)/g, "$1$2$3")
    .trim();
  const m = base.match(SIZE_RE);
  if (!m) {
    const c = base.match(COUNT_RE);
    return c ? `${Number(c[1])}u` : null;
  }
  let [, v, u] = m;
  v = Number(v.replace(",", "."));
  if (u === "gr") u = "g";
  if (u === "l") [v, u] = [v * 1000, "ml"];
  if (u === "cl") [v, u] = [v * 10, "ml"];
  if (/^(caps|capsules?|gelules?|comprimes?|cps?)$/.test(u)) u = "u";
  else if (/^sachets?$/.test(u)) u = "sachets";
  else if (/^ampoules?$/.test(u)) u = "ampoules";
  else if (/^(unites?|pieces?)$/.test(u)) u = "unites";
  return `${v}${u}`;
}

function upRatio(s) {
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, "");
  return letters ? letters.replace(/[^A-ZÀ-Þ]/g, "").length / letters.length : 0;
}
const wellCased = (s) => upRatio(s) > 0.04 && upRatio(s) < 0.6;
function titleCase(s) {
  if (wellCased(s)) return s;
  return s.toLowerCase().replace(/(^|[\s\-'(])([a-zà-ÿ])/g, (m, p, c) => p + c.toUpperCase()).replace(/\b(\d+)\s?Ml\b/g, "$1 ml").replace(/\bSpf\b/g, "SPF");
}

function slugify(s) {
  return norm(s).replace(/\s+/g, "-").slice(0, 70).replace(/-+$/, "");
}

const ambiguousPrefixes = new Set(["3a3575d4", "42af2833"]);
const shortId = (key, extra = ambiguousPrefixes) => {
  const hash = createHash("sha1").update(key).digest("hex");
  const prefix = hash.slice(0, 8);
  return extra.has(prefix) ? hash.slice(0, 16) : prefix;
};

async function loadExclusions() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";
  if (!url || !key) return new Map();
  try {
    const res = await fetch(`${url}/rest/v1/paramin_shop_settings?select=shop,excluded_products`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return new Map();
    const rows = await res.json();
    return new Map(rows.map((r) => [r.shop, new Set(r.excluded_products || [])]));
  } catch {
    return new Map();
  }
}

async function main() {
  const exclusions = await loadExclusions();
  let extra = [];
  try {
    extra = (await import("./shops-html.mjs")).htmlShops.map((s) => ({ id: s.id, name: s.name, url: s.url }));
  } catch {}
  const shopHosts = new Map([...shops, ...extra].map((s) => [s.id, rootHost(s.url)]));
  const files = (await readdir(rawDir)).filter((f) => f.endsWith(".json") && f !== "hygiepara.json");
  const crawls = await Promise.all(files.map(async (f) => JSON.parse(await readFile(new URL(f, rawDir), "utf8"))));
  for (const c of crawls) if (c.source === "dropy" && c.url) shopHosts.set(c.shop, rootHost(c.url));
  const offers = crawls.flatMap((c) => c.offers.map((o) => {
    const cleanEan = o.ean && /^\d{8,14}$/.test(o.ean) && !FAKE_EAN_RE.test(o.ean) ? o.ean : null;
    const expectedHost = shopHosts.get(o.shop);
    const offerHost = rootHost(o.url);
    const urlOk = httpUrl(o.url) && (!expectedHost || offerHost === expectedHost || offerHost.endsWith("." + expectedHost));
    return {
      ...o,
      ean: cleanEan,
      rawEan: cleanEan,
      image: httpUrl(o.image) ? o.image : null,
      checkedAt: c.checked ? c.checked[o.url] ?? null : c.crawledAt,
      _urlOk: urlOk,
    };
  })).filter((o) => o._urlOk && Number.isFinite(o.price) && o.price > 0 && o.price <= MAX_OFFER_PRICE);

  const brandMap = new Map();
  for (const o of offers) {
    if (!o.brand) continue;
    const k = norm(o.brand);
    if (k.length < 2 || /^\d+$/.test(k)) continue;
    const e = brandMap.get(k) || { names: new Map(), count: 0 };
    e.count++;
    e.names.set(o.brand, (e.names.get(o.brand) || 0) + 1);
    brandMap.set(k, e);
  }
  for (const k of [...brandMap.keys()]) if (NOT_BRANDS.has(k.replace(/ /g, ""))) brandMap.delete(k);
  const compact = (k) => {
    const c = k.replace(/ (tunisie|tn|officiel|official)( .*)?$/, "").replace(/ /g, "");
    return BRAND_ALIASES[c] || c;
  };
  const brandGroups = new Map();
  for (const [k, e] of brandMap) {
    const g = brandGroups.get(compact(k)) || [];
    g.push([k, e]);
    brandGroups.set(compact(k), g);
  }
  const canonical = new Map();
  for (const g of brandGroups.values()) {
    g.sort((a, b) => b[1].count - a[1].count);
    const [head, he] = g[0];
    for (const [k, e] of g.slice(1)) {
      he.count += e.count;
      for (const [n, c] of e.names) he.names.set(n, (he.names.get(n) || 0) + c);
      brandMap.delete(k);
      canonical.set(k, head);
    }
  }
  const canon = (k) => (k ? canonical.get(k) || k : k);
  const brandKeys = [...brandMap.entries()].filter(([, e]) => e.count >= 3).map(([k]) => k).sort((a, b) => b.length - a.length);
  const brandLabel = (k) => {
    const target = compact(k);
    const score = (n) => (norm(n).replace(/ /g, "") === target ? 2 : compact(norm(n)) === target ? 1 : 0);
    const names = [...brandMap.get(k).names.entries()].sort((a, b) => score(b[0]) - score(a[0]) || b[1] - a[1]).map(([n]) => n);
    if (BRAND_NAMES[target]) return BRAND_NAMES[target];
    if (target.length <= 4 && names.some((n) => n === n.toUpperCase())) return names.find((n) => n === n.toUpperCase());
    const mixed = names.find((n) => n !== n.toUpperCase() && n !== n.toLowerCase());
    return (mixed || titleCase(names[0])).replace(/\s+(tunisie|tn|officiel|official)$/i, "");
  };

  for (const o of offers) {
    const n = norm(o.name);
    let bk = o.brand ? canon(norm(o.brand)) : null;
    if (!bk || !brandMap.has(bk)) bk = brandKeys.find((k) => n === k || n.startsWith(k + " ")) || bk;
    const lead = brandKeys.find((k) => n.startsWith(k + " "));
    if (lead && bk && lead !== bk && !lead.startsWith(bk) && ` ${n} `.includes(` ${bk} `)) bk = lead;
    o.brandKey = bk && brandMap.has(bk) ? bk : null;
    o.size = sizeOf(o.name);
    const tokens = n.split(" ").filter((t) => t && !STOP.has(t) && !(o.brandKey || "").split(" ").includes(t) && !SIZE_RE.test(t) && !/^\d+$/.test(t));
    o.fuzzy = o.brandKey && o.size && tokens.length >= 2 ? `${o.brandKey}|${o.size}|${[...new Set(tokens)].sort().join(" ")}` : null;
    const clean = n.replace(/\b(date|dlu|dluo|exp|expiration|peremption)\b( (exp|proche|courte|de|d))*( \d{1,2})?( \d{2,4})?/g, " ").replace(/\b(promo|destockage|offre speciale)\b/g, " ").replace(/\b\d ?en ?\d\b/g, " ");
    o.tokens = new Set(clean.split(" ").filter((t) => t && !STOP.has(t) && !LOOSE_STOP.has(t) && !(o.brandKey || "").split(" ").includes(t) && !SIZE_RE.test(t) && !/^\d+$/.test(t)).map(soft));
    o.nums = [...new Set(clean.replace(SIZE_RE, " ").match(/\d+/g) || [])].sort().join(",");
    o.bundle = /\b(coffret|pack|kit|lot|trousse|offert|offerte|cadeau|gratuit|duo|trio)\b/.test(n) || /(^|[^0-9a-z])\+\s*[a-z]/i.test(o.name.replace(/spf\s*\d+\s*\+/gi, ""));
  }

  const bySuffix = new Map();
  for (const o of offers) {
    if (!o.ean || o.ean.length < 12 || !o.brandKey) continue;
    const k = `${o.brandKey}|${o.size}|${o.ean.slice(-8)}`;
    if (!bySuffix.has(k)) bySuffix.set(k, new Set());
    bySuffix.get(k).add(o.ean);
  }
  let fixedEans = 0;
  for (const o of offers) {
    if (!o.ean || o.ean.length < 8 || o.ean.length > 11 || !o.brandKey) continue;
    const full = [...(bySuffix.get(`${o.brandKey}|${o.size}|${o.ean.slice(-8)}`) || [])].filter((e) => e.endsWith(o.ean));
    if (full.length !== 1) continue;
    o.oldKey = `ean:${o.ean}`;
    o.ean = full[0];
    fixedEans++;
  }
  console.log(`${fixedEans} EAN tronqués complétés`);

  const groups = new Map();
  const fuzzyToGroup = new Map();
  const add = (key, o) => {
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  };
  for (const o of offers) if (o.ean) add(`ean:${o.ean}`, o);
  for (const [key, list] of groups) {
    const sizes = {};
    for (const o of list) if (o.size) sizes[o.size] = (sizes[o.size] || 0) + 1;
    const ranked = Object.entries(sizes).sort((a, b) => b[1] - a[1]);
    if (ranked.length < 2) continue;
    const main = ranked[0][0];
    const keep = [];
    for (const o of list) {
      if (o.size && o.size !== main) {
        o.ean = null;
        o.splitFromEan = true;
      } else keep.push(o);
    }
    groups.set(key, keep);
  }
  const spfOf = (n) => norm(n).match(/\bspf ?(\d{2,3})\b/)?.[1] || null;
  for (const [key, list] of groups) {
    const spfs = {};
    for (const o of list) { const v = spfOf(o.name); if (v) spfs[v] = (spfs[v] || 0) + 1; }
    const ranked = Object.entries(spfs).sort((a, b) => b[1] - a[1]);
    if (ranked.length < 2 || ranked[0][1] === ranked[1][1]) continue;
    const main = ranked[0][0];
    const keep = [];
    for (const o of list) {
      const v = spfOf(o.name);
      if (v && v !== main) {
        o.ean = null;
        o.splitFromEan = true;
      } else keep.push(o);
    }
    groups.set(key, keep);
  }
  let evicted = 0;
  for (const [key, list] of groups) {
    if (list.length < 3) continue;
    const multi = list.filter((o) => MULTI_RE.test(norm(o.name)));
    if (multi.length && multi.length * 2 < list.length) {
      for (const o of multi) {
        o.ean = null;
        o.splitFromEan = true;
        evicted++;
      }
      groups.set(key, list.filter((o) => !multi.includes(o)));
    }
  }
  for (const [key, list] of groups) {
    if (list.length < 2) continue;
    const prices = list.map((o) => o.price).filter((x) => x > 0).sort((a, b) => a - b);
    if (list.length === 2) {
      if (prices.length === 2 && prices[1] / prices[0] >= 3) {
        for (const o of list) {
          o.ean = null;
          o.splitFromEan = true;
          evicted++;
        }
        groups.set(key, []);
      }
      continue;
    }
    const med = prices[Math.floor(prices.length / 2)];
    if (!med) continue;
    const keep = [];
    for (const o of list) {
      if (o.price > 0 && (o.price < med * 0.45 || o.price > med * 2.2)) {
        o.ean = null;
        o.splitFromEan = true;
        evicted++;
      } else keep.push(o);
    }
    groups.set(key, keep);
  }
  for (const [key, list] of [...groups]) if (!list.length) groups.delete(key);
  console.log(`${evicted} offres écartées de leur groupe pour prix aberrant`);
  const sigOf = (o) => (o.brandKey && o.size && o.tokens.size >= 2 ? `${o.brandKey}|${o.size.replace(/^(\d+(?:\.\d+)?)g$/, "$1ml")}|${[...o.tokens].sort().join(" ")}|${o.nums}|${spfOf(o.name) || ""}|${o.bundle ? 1 : 0}` : null);
  const medianOf = (list) => {
    const xs = list.map((o) => o.price).filter((x) => x > 0).sort((a, b) => a - b);
    return xs[Math.floor(xs.length / 2)] || 0;
  };
  const sigOwner = new Map();
  let eanMerged = 0;
  for (const [key, list] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    if (!groups.has(key) || !list.length) continue;
    const sigs = [...new Set(list.map(sigOf).filter(Boolean))];
    const owner = sigs.map((x) => sigOwner.get(x)).find((k) => k && k !== key && groups.has(k));
    if (owner) {
      const target = groups.get(owner);
      const shops = new Set(target.map((o) => o.shop));
      const m1 = medianOf(target), m2 = medianOf(list);
      if (!incompatibleGroups(list,target) && !list.some((o) => shops.has(o.shop)) && m1 > 0 && m2 > 0 && m1 / m2 < 1.3 && m2 / m1 < 1.3) {
        for (const o of list) {
          o.oldKey = o.oldKey || key;
          target.push(o);
        }
        groups.delete(key);
        eanMerged++;
        continue;
      }
    }
    for (const x of sigs) if (!sigOwner.has(x)) sigOwner.set(x, key);
  }
  console.log(`${eanMerged} groupes EAN fusionnés (même produit, EAN différent)`);
  for (const [key, list] of groups) for (const o of list) if (o.fuzzy && !fuzzyToGroup.has(o.fuzzy)) fuzzyToGroup.set(o.fuzzy, key);
  const VARIANTS = [
    ["souple", "medium", "dure", "extra", "ultra"],
    ["jour", "nuit"],
    ["homme", "femme", "men", "women"],
    ["fille", "garcon"],
    ["enfant", "enfants", "adulte", "bebe", "junior", "kids"],
    ["claire", "clair", "doree", "dore", "medium", "sable", "beige", "naturel", "naturelle", "fonce", "bronze", "ivoire", "light", "dark"],
    ["riche", "legere", "leger"],
    ["grasse", "grasses", "seche", "seches", "mixte", "mixtes", "normale", "normales"],
    ["blanc", "blanche", "noir", "noire", "rose", "bleu", "bleue", "vert", "verte", "rouge", "jaune", "gris", "violet"],
    ["teintee", "teinte", "invisible", "transparent"],
  ];
  const SOFT_VARIANTS = VARIANTS.map((g) => [...new Set(g.map(soft))]);
  const variantSig = (tokens) => SOFT_VARIANTS.map((g) => g.filter((t) => tokens.has(t)).sort().join("+"));
  const groupVariants = new Map();
  const looseIndex = new Map();
  const brandIndex = new Map();
  const looseSize = (sz) => sz.replace(/^(\d+(?:\.\d+)?)g$/, "$1ml");
  const groupShops = new Map();
  const remember = (key, o) => {
    if (!groupVariants.has(key)) groupVariants.set(key, VARIANTS.map(() => new Set()));
    variantSig(o.tokens).forEach((v, i) => groupVariants.get(key)[i].add(v));
    if (!groupShops.has(key)) groupShops.set(key, new Set());
    groupShops.get(key).add(o.shop);
    if (!o.brandKey || o.tokens.size < 1) return;
    if (o.tokens.size >= 3) {
      if (!brandIndex.has(o.brandKey)) brandIndex.set(o.brandKey, []);
      brandIndex.get(o.brandKey).push({ key, tokens: o.tokens, nums: o.nums, spf: spfOf(o.name), bundle: o.bundle, price: o.price });
    }
    if (!o.size) return;
    const ik = `${o.brandKey}|${looseSize(o.size)}`;
    if (!looseIndex.has(ik)) looseIndex.set(ik, []);
    looseIndex.get(ik).push({ key, tokens: o.tokens, nums: o.nums, spf: spfOf(o.name), bundle: o.bundle, price: o.price });
  };
  for (const [key, list] of groups) for (const o of list) remember(key, o);
  const variantsOk = (o, key) => {
    const mine = variantSig(o.tokens);
    const theirs = groupVariants.get(key);
    return !theirs || mine.every((v, i) => [...theirs[i]].every((w) => w === v));
  };
  const looseMatch = (o, skip = null) => {
    if (!o.brandKey || o.tokens.size < 1) return null;
    const spf = spfOf(o.name);
    if (!o.size) {
      if (o.tokens.size < 3) return null;
      const hits = new Set();
      for (const c of brandIndex.get(o.brandKey) || []) {
        if (!groups.has(c.key) || c.key === skip || c.nums !== o.nums || c.spf !== spf || c.bundle !== o.bundle || !(o.price > 0 && c.price > 0 && o.price / c.price < 1.4 && c.price / o.price < 1.4) || groupShops.get(c.key)?.has(o.shop) || !variantsOk(o, c.key)) continue;
        let inter = 0;
        for (const t of o.tokens) if (c.tokens.has(t)) inter++;
        const small = Math.min(o.tokens.size, c.tokens.size);
        if (inter < small || small < 3 || inter / (o.tokens.size + c.tokens.size - inter) < 0.75) continue;
        hits.add(c.key);
        if (hits.size > 1) return null;
      }
      return hits.size === 1 ? [...hits][0] : null;
    }
    let best = null, bestScore = 0, tie = false;
    const tied = new Set();
    const singles = new Set();
    for (const c of looseIndex.get(`${o.brandKey}|${looseSize(o.size)}`) || []) {
      if (!groups.has(c.key) || c.key === skip || c.nums !== o.nums || c.spf !== spf || c.bundle !== o.bundle || !(o.price > 0 && c.price > 0 && o.price / c.price < 1.4 && c.price / o.price < 1.4) || groupShops.get(c.key)?.has(o.shop) || !variantsOk(o, c.key)) continue;
      let inter = 0;
      for (const t of o.tokens) if (c.tokens.has(t)) inter++;
      const small = Math.min(o.tokens.size, c.tokens.size);
      if (inter < small || small < 1) continue;
      if (small === 1) {
        if (o.tokens.size !== 1 || c.tokens.size !== 1 || [...o.tokens][0].length < 4) continue;
        singles.add(c.key);
        continue;
      }
      const score = inter / (o.tokens.size + c.tokens.size - inter);
      if (score < 0.6) continue;
      if (score > bestScore + 1e-9) {
        best = c.key;
        bestScore = score;
        tie = false;
        tied.clear();
        tied.add(c.key);
      } else if (Math.abs(score - bestScore) < 1e-9 && c.key !== best) {
        tie = true;
        tied.add(c.key);
      }
    }
    if (best && !tie) return best;
    if (best && tie) {
      const ranked = [...tied].map((k) => [k, groupShops.get(k)?.size || 0]).sort((x, y) => y[1] - x[1]);
      if (ranked[0][1] >= 5 && ranked[0][1] >= ranked[1][1] * 3) return ranked[0][0];
    }
    return singles.size === 1 ? [...singles][0] : null;
  };
  let looseCount = 0;
  const pending = [];
  for (const o of offers) {
    if (o.ean) continue;
    let key = !o.splitFromEan && o.fuzzy ? fuzzyToGroup.get(o.fuzzy) : null;
    if (key) {
      const target = groups.get(key) || [];
      const med = medianOf(target);
      const spf = spfOf(o.name);
      const tSpf = target.map((x) => spfOf(x.name)).find(Boolean) || null;
      if ((key.startsWith("ean:") && groupShops.get(key)?.has(o.shop)) || (med > 0 && (o.price < med * 0.45 || o.price > med * 2.2)) || (spf && tSpf && spf !== tSpf) || MULTI_RE.test(norm(o.name)) !== target.some((x) => MULTI_RE.test(norm(x.name)))) {
        key = null;
      }
    }
    if (!key && !o.splitFromEan) {
      key = looseMatch(o);
      if (key) {
        looseCount++;
        o.oldKey = o.fuzzy ? `fz:${o.fuzzy}` : `one:${o.shop}:${o.id}`;
      }
    }
    key = key || (o.splitFromEan ? `one:${o.shop}:${o.id}` : o.fuzzy ? `fz:${o.fuzzy}` : `one:${o.shop}:${o.id}`);
    if (!o.splitFromEan && o.fuzzy && !fuzzyToGroup.has(o.fuzzy)) fuzzyToGroup.set(o.fuzzy, key);
    add(key, o);
    remember(key, o);
    o.key = key;
    if (!o.oldKey && !o.splitFromEan) pending.push(o);
  }
  for (let pass = 0; pass < 2; pass++) {
    for (const o of pending) {
      const list = groups.get(o.key);
      if (!list || list.length !== 1 || o.oldKey) continue;
      const target = looseMatch(o);
      if (!target || target === o.key) continue;
      groups.delete(o.key);
      groupShops.delete(o.key);
      o.oldKey = o.key;
      o.key = target;
      add(target, o);
      remember(target, o);
      looseCount++;
    }
  }
  let mergedGroups = 0;
  for (const [key, list] of [...groups]) {
    if (key.startsWith("ean:") || list.length < 2 || list.length > 3 || !groups.has(key)) continue;
    const shops = groupShops.get(key);
    groupShops.set(key, new Set());
    const targets = list.map((o) => looseMatch(o, key));
    groupShops.set(key, shops);
    const target = targets[0];
    if (!target || target === key || incompatibleGroups(list,groups.get(target)??[]) || !targets.every((x) => x === target) || [...shops].some((sh) => groupShops.get(target)?.has(sh))) continue;
    groups.delete(key);
    groupShops.delete(key);
    for (const o of list) {
      o.oldKey = o.oldKey || key;
      o.key = target;
      add(target, o);
      remember(target, o);
    }
    mergedGroups++;
  }
  console.log(`${looseCount} offres sans EAN rapprochées par le nom, ${mergedGroups} petits groupes fusionnés`);

  const mergedKeys = new Map();
  const strictOwner = new Map();
  let strictMerged = 0;
  for (const [key, list] of [...groups].sort((a, b) => new Set(b[1].map((o) => o.shop)).size - new Set(a[1].map((o) => o.shop)).size)) {
    const names = [...new Set(list.map((o) => strictName(o.name)))];
    const owner = names.every(Boolean) ? strictOwner.get(names[0]) : null;
    if (owner && names.every((n) => strictOwner.get(n) === owner)) {
      const target = groups.get(owner);
      const brandsOk = !list.some((o) => o.brandKey && target.some((x) => x.brandKey && x.brandKey !== o.brandKey));
      const targetShops = new Set(target.map((o) => o.shop));
      const overlap = list.some((o) => targetShops.has(o.shop));
      const ratio = medianOf(list) / medianOf(target);
      const margin = overlap ? 1.15 : targetShops.size >= 3 && list.every((o) => o.size) ? 2 : 1.4;
      const close = ratio > 1 / margin && ratio < margin;
      const wrongPrice = targetShops.size >= 3 && list.length === 1 && !overlap && list[0].size && (ratio < LOW_PRICE_RATIO || ratio > HIGH_PRICE_RATIO);
      if (brandsOk && (close || wrongPrice) && !incompatibleGroups(list, target)) {
        for (const o of list) {
          o.mergedFrom = key;
          target.push(o);
        }
        groups.delete(key);
        mergedKeys.set(key, owner);
        strictMerged++;
        continue;
      }
    }
    for (const n of names) if (n && !strictOwner.has(n)) strictOwner.set(n, key);
  }
  console.log(`${strictMerged} fiches au nom identique regroupées`);

  const colliding = new Set(ambiguousPrefixes);
  const seenPrefixes = new Map();
  const registerPrefix = (k) => {
    const p8 = createHash("sha1").update(k).digest("hex").slice(0, 8);
    const prev = seenPrefixes.get(p8);
    if (prev && prev !== k) colliding.add(p8);
    else seenPrefixes.set(p8, k);
  };
  for (const [key, list] of groups) {
    registerPrefix(key);
    for (const o of list) if (o.oldKey && !groups.has(o.oldKey)) registerPrefix(o.oldKey);
  }
  for (const key of mergedKeys.keys()) registerPrefix(key);
  const idOf = (k) => shortId(k, colliding);

  const aliases = {};
  for (const [from, to] of mergedKeys) aliases[idOf(from)] = idOf(to);
  for (const [key, list] of groups) for (const o of list) if (o.oldKey && !groups.has(o.oldKey)) aliases[idOf(o.oldKey)] = idOf(key);
  const products = [];
  let suspicious = 0;
  for (const [key, all] of groups) {
    const pid = idOf(key);
    const list = all.filter((o) => !exclusions.get(o.shop)?.has(pid) && !(o.mergedFrom && exclusions.get(o.shop)?.has(idOf(o.mergedFrom))));
    if (!list.length) continue;
    const byShop = new Map();
    for (const o of list) {
      const prev = byShop.get(o.shop);
      if (!prev || (o.inStock && !prev.inStock) || (o.inStock === prev.inStock && o.price < prev.price)) byShop.set(o.shop, o);
    }
    let offersOut = [...byShop.values()]
      .sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price || Number(Boolean(giftOf(b.name))) - Number(Boolean(giftOf(a.name))))
      .map((o) => ({ shop: o.shop, checkedAt: o.checkedAt, price: Math.round(o.price * 1000) / 1000, regular: o.regular, inStock: o.inStock, url: o.url, name: o.name, ...(giftOf(o.name) ? { gift: giftOf(o.name) } : {}) }));
    const plain = list.map((o) => o.name).filter((n) => !/offert|coffret|pack|\+|gratuit|date e|-\d+ ?%/i.test(n));
    const names = (plain.length ? plain : list.map((o) => o.name)).sort((a, b) => a.length - b.length);
    const mixed = names.filter(wellCased);
    const picked = (mixed.length ? mixed : names)[Math.floor(((mixed.length || names.length) - 1) / 2)];
    const title = (mixed.length ? picked : titleCase(picked)).replace(/^\p{Ll}/u, (ch) => ch.toUpperCase());
    const brandKey = list.find((o) => o.brandKey)?.brandKey || null;
    offersOut = matchPresentation(title, offersOut);
    const plausible = plausibleOffers(offersOut);
    suspicious += offersOut.length - plausible.length;
    offersOut = plausible;
    if(!offersOut.length)continue;
    const inStock = offersOut.filter((o) => o.inStock);
    const ean = key.startsWith("ean:") ? key.slice(4) : null;
    const compatible = matchPresentation(title,list);
    const eans = [...new Set(compatible.map((o) => o.rawEan).filter((e) => e && /^\d{8,14}$/.test(e) && e !== ean))].slice(0, 12);
    products.push({
      id: pid,
      slug: `${slugify(title)}-${pid}`,
      title,
      brand: brandKey ? brandLabel(brandKey) : null,
      brandSlug: brandKey ? slugify(brandKey) : null,
      ean,
      ...(eans.length ? { eans } : {}),
      size: compatible.find((o) => o.size)?.size || null,
      category: categorize(title, list.map((o) => o.categories || [])),
      images: [...new Set([...offersOut.filter((o) => !PROMO_IMAGE_SHOPS.has(o.shop)), ...offersOut].map((x) => compatible.find((o) => o.shop === x.shop && o.image)?.image).concat(compatible.map((o) => o.image)).filter(Boolean))].slice(0, 4),
      minPrice: inStock.length ? inStock[0].price : null,
      maxPrice: inStock.length ? inStock[inStock.length - 1].price : null,
      medianPrice: inStock.length ? inStock[Math.floor(inStock.length / 2)].price : null,
      shopsCount: offersOut.length,
      inStockCount: inStock.length,
      offers: offersOut,
    });
  }

  console.log(`${suspicious} prix invraisemblables retirés`);

  products.sort((a, b) => b.inStockCount - a.inStockCount || b.shopsCount - a.shopsCount);

  const known = new Set([...shops, ...extra].map((s) => s.id));
  const dropyShops = crawls.filter((c) => c.source === "dropy" && !known.has(c.shop)).map((c) => ({ id: c.shop, name: c.name || c.shop, url: c.url || "" }));
  const shopStats = [...shops, ...extra, ...dropyShops].map((s) => {
    const c = crawls.find((x) => x.shop === s.id);
    return { id: s.id, name: s.name, url: s.url, offers: c?.offers.length || 0, crawledAt: c?.crawledAt || null };
  });

  console.log(`${settleByBrand(products)} produits classés grâce à leur marque`);
  const previous = await readPrevious(["catalog-prev.json", "catalog.json"].map((f) => new URL(`../data/${f}`, import.meta.url)));
  if (previous) console.log(`${keepSlugs(products, previous)} adresses de fiches conservées malgré un nouveau titre`);
  else console.warn("Aucun catalogue précédent : les adresses suivent les titres.");

  if (!products.length || new Set(products.map(p => p.id)).size !== products.length || new Set(products.map(p => p.slug)).size !== products.length) throw new Error("Catalogue vide ou identifiants en conflit");
  if (products.some(p => p.offers.some(o => !Number.isFinite(o.price) || o.price <= 0))) throw new Error("Prix invalide");
  const liveIds=new Set(products.map(p=>p.id));
  const previousIds={"4c43c2a5":"9c398bdf","656fab46":"9c398bdf","1cfb76cc":"8c4e4a97","628211c5":"aa89051d"};
  for(const [from,to] of Object.entries(previousIds)){
    if(!liveIds.has(from)&&liveIds.has(to)&&!aliases[from])aliases[from]=to;
  }
  if (previous) console.log(`${followMoved(products, aliases, previous)} fiches déplacées redirigées vers leur nouvelle adresse`);
  const catalog = { generatedAt: new Date().toISOString(), shops: shopStats, products, aliases };
  const pendingCatalog = new URL("../data/catalog." + process.pid + ".tmp", import.meta.url);
  await writeFile(pendingCatalog, JSON.stringify(catalog));
  await rename(pendingCatalog, new URL("../data/catalog.json", import.meta.url));

  const multi = products.filter((p) => p.shopsCount >= 2);
  const savings = multi.filter((p) => p.inStockCount >= 2).map((p) => (p.maxPrice - p.minPrice) / p.maxPrice);
  console.log(`${offers.length} offres -> ${products.length} produits`);
  console.log(`${multi.length} produits vendus par 2 paras ou plus (${products.filter((p) => p.shopsCount >= 3).length} par 3 ou plus)`);
  if (savings.length) console.log(`Écart moyen entre la para la moins chère et la plus chère : ${Math.round((savings.reduce((a, b) => a + b, 0) / savings.length) * 100)} %`);
  const cats = {};
  for (const p of products) cats[p.category] = (cats[p.category] || 0) + 1;
  console.log(cats);
}

if (import.meta.main) main();
