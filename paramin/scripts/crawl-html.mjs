import { readFile, writeFile, mkdir } from "node:fs/promises";
import { decode, extractEan } from "./crawl.mjs";
import { htmlShops } from "./shops-html.mjs";

const UA = "Mozilla/5.0 (compatible; ParaminBot/0.1; +https://paramini.tn/a-propos; comparateur de prix parapharmacie Tunisie)";
const DELAY_MS = 1000;
const MAX_FAILS = 8;
const SAVE_EVERY = 250;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Blocked extends Error {}

function parseRobots(txt) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!lastWasAgent) groups.push((current = { agents: [], rules: [], delay: 0 }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (current && (key === "allow" || key === "disallow") && value) current.rules.push({ allow: key === "allow", path: value });
      else if (current && key === "crawl-delay" && Number.isFinite(Number(value))) current.delay = Math.max(current.delay, Math.min(10, Number(value)));
    }
  }
  const own = groups.filter((g) => g.agents.some((a) => a === "paraminbot" || a === "paraminbot/0.1"));
  const chosen = own.length ? own : groups.filter((g) => g.agents.includes("*"));
  const rules = chosen.flatMap((g) => g.rules).map((r) => ({
    ...r,
    re: new RegExp("^" + r.path.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$|\$$/, "$")),
  }));
  const delay = chosen.reduce((max, g) => Math.max(max, g.delay || 0), 0);
  return { rules, delayMs: Math.max(DELAY_MS, Math.round(delay * 1000)) };
}

function allowed(rules, url) {
  const u = new URL(url);
  const path = u.pathname + u.search;
  let best = null;
  for (const r of rules) {
    if (!r.re.test(path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return !best || best.allow;
}

function isChallenge(status, body, headers) {
  if (headers.get("cf-mitigated")) return true;
  if (![403, 429, 503].includes(status)) return false;
  return /cf-chl|challenge-platform|just a moment|captcha|attention required/i.test(body.slice(0, 20000));
}

function makeClient(shop) {
  let last = 0;
  let fails = 0;
  const client = {
    rules: [],
    delayMs: DELAY_MS,
    requests: 0,
    async get(url, attempt = 1, hops = 0) {
      if (!allowed(client.rules, url)) return { status: 0, url, body: null, disallowed: true };
      const wait = last + client.delayMs - Date.now();
      if (wait > 0) await sleep(wait);
      let res, body;
      try {
        client.requests++;
        res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "fr-FR,fr;q=0.9" }, redirect: "manual", signal: AbortSignal.timeout(45000) });
        body = await res.text();
      } catch (e) {
        last = Date.now();
        if (attempt >= 3) {
          if (++fails >= MAX_FAILS) throw new Blocked(`${shop.id}: trop d'erreurs réseau (${e.message})`);
          return { status: 0, url, body: null };
        }
        await sleep(5000 * attempt);
        return client.get(url, attempt + 1, hops);
      }
      last = Date.now();
      if (isChallenge(res.status, body, res.headers)) throw new Blocked(`${shop.id}: protection anti-robot détectée (HTTP ${res.status}) sur ${url}`);
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc || hops >= 3) return { status: res.status, url, body: null };
        const next = new URL(loc, url).href;
        if (new URL(next).host !== new URL(shop.url).host) return { status: res.status, url, body: null, redirected: next };
        return client.get(next, 1, hops + 1);
      }
      if (res.status === 429 || res.status >= 500) {
        if (attempt >= 3) {
          if (++fails >= MAX_FAILS) throw new Blocked(`${shop.id}: HTTP ${res.status} répétés`);
          return { status: res.status, url, body: null };
        }
        await sleep(10000 * attempt);
        return client.get(url, attempt + 1, hops);
      }
      fails = 0;
      return { status: res.status, url, body: res.ok ? body : null };
    },
  };
  return client;
}

function sitemapEntries(xml) {
  const isIndex = /<sitemapindex/i.test(xml);
  const blocks = [...xml.matchAll(isIndex ? /<sitemap>([\s\S]*?)<\/sitemap>/gi : /<url>([\s\S]*?)<\/url>/gi)].map((m) => m[1]);
  const clean = (s) => s?.replace(/<!\[CDATA\[|\]\]>/g, "").trim().replace(/&amp;/g, "&");
  return {
    isIndex,
    entries: blocks
      .map((b) => ({
        loc: clean(b.match(/<loc>([\s\S]*?)<\/loc>/i)?.[1]),
        image: clean(b.match(/<image:loc>([\s\S]*?)<\/image:loc>/i)?.[1]) || null,
        lastmod: clean(b.match(/<lastmod>([\s\S]*?)<\/lastmod>/i)?.[1]) || null,
      }))
      .filter((e) => e.loc),
  };
}

async function listProducts(shop, client, robotsSitemaps) {
  const shopHost = new URL(shop.url).hostname.replace(/^www\./i, "").toLowerCase();
  const sameHost = (u) => {
    try {
      const h = new URL(u).hostname.replace(/^www\./i, "").toLowerCase();
      return h === shopHost || h.endsWith("." + shopHost);
    } catch {
      return false;
    }
  };
  const queue = [...new Set([...robotsSitemaps, ...shop.sitemaps])].filter(sameHost);
  const seen = new Set();
  const products = new Map();
  while (queue.length) {
    const sm = queue.shift();
    if (seen.has(sm) || !sameHost(sm)) continue;
    seen.add(sm);
    const { body } = await client.get(sm);
    if (!body || !/<(urlset|sitemapindex)/i.test(body)) continue;
    const { isIndex, entries } = sitemapEntries(body);
    if (isIndex) {
      for (const e of entries) if (sameHost(e.loc) && (!shop.childSitemap || shop.childSitemap.test(e.loc))) queue.push(e.loc);
      continue;
    }
    for (const e of entries) {
      if (!sameHost(e.loc) || !shop.productUrl.test(e.loc)) continue;
      if (shop.requireImage && !e.image) continue;
      if (!products.has(e.loc)) products.set(e.loc, e);
    }
  }
  return [...products.values()];
}

function attr(tag, name) {
  return tag.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i"))?.[1] ?? tag.match(new RegExp(`\\b${name}\\s*=\\s*'([^']*)'`, "i"))?.[1] ?? null;
}

function metas(html) {
  const out = {};
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = (attr(tag, "property") || attr(tag, "name") || attr(tag, "itemprop") || "").toLowerCase();
    const content = attr(tag, "content");
    if (!key || content == null) continue;
    (out[key] ||= []).push(decode(content));
  }
  return out;
}

function jsonLd(html) {
  const nodes = [];
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    nodes.push(n);
    if (n["@graph"]) walk(n["@graph"]);
  };
  for (const [, raw] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      walk(JSON.parse(raw.trim()));
    } catch {
      try {
        walk(JSON.parse(raw.trim().replace(/[\u0000-\u001f]+/g, " ").replace(/,\s*([}\]])/g, "$1")));
      } catch {}
    }
  }
  const type = (n, t) => [].concat(n["@type"] || []).includes(t);
  return { product: nodes.find((n) => type(n, "Product")) || null, breadcrumb: nodes.find((n) => type(n, "BreadcrumbList")) || null };
}

function dataProduct(html) {
  const raw = html.match(/data-product="([^"]*)"/)?.[1];
  if (!raw) return null;
  try {
    return JSON.parse(raw.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
  } catch {
    return null;
  }
}

function nuxtProduct(html, url) {
  const raw = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  if (!raw) return null;
  let a;
  try {
    a = JSON.parse(raw);
  } catch {
    return null;
  }
  const slug = decodeURIComponent(new URL(url).pathname.split("/").filter(Boolean).pop() || "");
  const r = (i) => (typeof i === "number" ? a[i] : i);
  const node = a.find((v) => v && typeof v === "object" && !Array.isArray(v) && "sellingPrice" in v && r(v.slug) === slug);
  if (!node) return null;
  const brand = r(node.brand);
  const status = String(r(node.availabilityStatus) || "");
  const price = Number(r(node.sellingPrice)) / 1000;
  const regular = Number(r(node.compareAtPrice)) / 1000;
  return {
    name: r(node.name),
    brand: brand && typeof brand === "object" ? r(brand.name) : null,
    price: price > 0 ? price : null,
    regular: regular > 0 ? regular : null,
    eans: [r(node.barcode), r(node.sku)],
    inStock: status ? !/OUT|UNAVAILABLE/i.test(status) : null,
  };
}

function nextProduct(html) {
  if (!html.includes("self.__next_f.push")) return null;
  let text = "";
  for (const [, s] of html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)) {
    try {
      text += JSON.parse(`"${s}"`);
    } catch {}
  }
  const start = text.indexOf('"product":{"id":');
  if (start < 0) return null;
  const from = text.indexOf("{", start);
  let depth = 0;
  let inStr = false;
  let end = -1;
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (c === "\\") i++;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) {
      end = i;
      break;
    }
  }
  if (end < 0) return null;
  let p;
  try {
    p = JSON.parse(text.slice(from, end + 1));
  } catch {
    return null;
  }
  const items = Array.isArray(p.items) ? p.items : [];
  const item = items.find((x) => x.isDefault) || items[0];
  const pr = item?.prices?.find((x) => !x.currency || x.currency === "TND") || item?.prices?.[0];
  if (!item || !pr) return null;
  const media = (p.media || []).find((m) => /image/i.test(m.mediaType || "image"));
  return {
    name: p.name,
    brand: p.brand?.name || null,
    price: Number(pr.promotionalPrice ?? pr.realPrice) || null,
    regular: Number(pr.realPrice) || null,
    eans: [item.barcode, item.sku, item.manufacturerPartNumber],
    inStock: typeof item.inStock === "boolean" ? items.some((x) => x.inStock) : null,
    image: media?.mediaPath || null,
  };
}

export function parsePrice(v) {
  if (v == null) return null;
  if (typeof v === "number") return v > 0 ? v : null;
  let s = String(v).replace(/&nbsp;| | /g, " ").replace(/[^\d.,]/g, "");
  if (!s) return null;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) s = lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (lastComma >= 0) s = s.replace(/,(?=.*,)/g, "").replace(",", ".");
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\.(?=.*\.)/g, "");
  const n = Math.round(Number(s) * 1000) / 1000;
  return Number.isFinite(n) && n > 0 ? n : null;
}

function cleanEan(...candidates) {
  const code = extractEan(...candidates.filter((c) => c != null && c !== ""));
  if (!code || /^(1234567|2\d{12}$|0{4})/.test(code)) return null;
  return code;
}

function availability(v) {
  const s = String(v ?? "").toLowerCase();
  if (!s) return null;
  if (/outofstock|soldout|discontinued|out of stock|out_of_stock|unavailable|rupture|épuisé/.test(s)) return false;
  if (/instock|limitedavailability|onlineonly|in stock|in_stock|available|last_remaining|en stock|disponible/.test(s)) return true;
  return null;
}

function mainArea(html) {
  const body = Math.max(0, html.search(/<body\b/i));
  const starts = ["js-product-prices", 'class="product-prices', "price-group", 'class="product-price-group', 'id="priceValue"', '<ins class="font-size-36'].map((k) => html.indexOf(k, body)).filter((i) => i >= 0);
  if (!starts.length) return "";
  const start = Math.min(...starts);
  const chunk = html.slice(start, start + 5000);
  const stop = chunk.search(/product-actions|id="add-to-cart-or-refresh"|class="product-add-to-cart|id="button-cart"|product-stats/);
  return stop > 200 ? chunk.slice(0, stop) : chunk.slice(0, 2500);
}

function textPrice(area, cls) {
  const m = area.match(new RegExp(`<[a-z]+\\b[^>]*class=["'](?:[^"']*\\s)?${cls}(?:\\s[^"']*)?["'][^>]*>`, "i"));
  if (!m) return null;
  const after = area.slice(m.index + m[0].length, m.index + m[0].length + 400).replace(/<span[^>]*visually-hidden[^>]*>[\s\S]*?<\/span>/gi, "");
  const text = decode(after.replace(/<[^>]+>/g, " ")).replace(/ /g, " ");
  return text.match(/^\s*(\d[\d .,]*\d|\d)/)?.[1] ?? null;
}

function breadcrumbs(html, ld) {
  let names = [];
  if (ld?.itemListElement) {
    names = [].concat(ld.itemListElement)
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map((e) => decode(e.name ?? e.item?.name ?? ""));
  } else {
    const body = Math.max(0, html.search(/<body\b/i));
    const m = html.slice(body).match(/<(?:nav|ol|ul|div)\b[^>]*class="(?![^"]*mobile)[^"]*breadcrumb[^"]*"[^>]*>([\s\S]*?)<\/(?:ol|ul)>/i);
    names = [...(m?.[1] || "").matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => decode(x[1]));
  }
  names = names.filter(Boolean);
  if (names.length && /^(accueil|home|الرئيسية)$/i.test(names[0])) names = names.slice(1);
  return names.slice(0, -1).filter((n) => n.length < 80 && !/^(catalogue|produits|boutique)$/i.test(n));
}

function firstImage(...cands) {
  for (const c of cands.flat()) {
    const v = typeof c === "object" && c ? c.url || c.contentUrl || c["@id"] : c;
    if (v && typeof v === "string" && /^https?:\/\//.test(v) && !/logo/i.test(v)) return v;
  }
  return null;
}

export function parseProduct(shop, entry, html) {
  const ld = jsonLd(html);
  const p = ld.product;
  const meta = metas(html);
  const dp = dataProduct(html);
  const area = mainArea(html);
  const offer = [].concat(p?.offers || [])[0] || null;
  const m1 = (k) => meta[k]?.[0] ?? null;
  const app = (shop.platform === "nuxt" ? nuxtProduct(html, entry.loc) : null) || (shop.platform === "next" ? nextProduct(html) : null) || {};
  const listPrice = [].concat(offer?.priceSpecification || []).find((s) => /ListPrice/i.test(s?.priceType || ""))?.price;

  const currency = offer?.priceCurrency || m1("product:price:currency");
  if (currency && !/^(TND|DT)$/i.test(currency)) return null;

  const htmlPrice =
    textPrice(area, "product-price-new") ??
    attr(area.match(/<[^>]*class=["'][^"']*current-price-value[^"']*["'][^>]*>/)?.[0] || "", "content") ??
    attr(area.match(/<[^>]*itemprop="price"[^>]*>/)?.[0] || "", "content") ??
    textPrice(area, "current-price") ??
    textPrice(area, "product__price") ??
    textPrice(area, "product-price") ??
    textPrice(area, "new-price") ??
    area.slice(0, 400).match(/<ins\b[^>]*>([^<]+)</)?.[1] ??
    null;
  const ldPrice = offer?.price ?? offer?.lowPrice ?? null;
  const candidates = shop.platform === "opencart" ? [htmlPrice, ldPrice] : [app.price, ldPrice, htmlPrice, dp?.price_amount, m1("product:price:amount")];
  const price = candidates.map(parsePrice).find(Boolean) ?? null;
  if (!price) return null;

  const regularRaw =
    app.regular ??
    listPrice ??
    (dp?.has_discount ? dp?.regular_price_amount ?? dp?.regular_price : null) ??
    textPrice(area, "product-price-old") ??
    textPrice(area, "product__regular-price") ??
    textPrice(area, "regular-price") ??
    textPrice(area, "old-price") ??
    area.slice(0, 400).match(/<del\b[^>]*>([\s\S]*?)<\/del>/)?.[1]?.replace(/<[^>]+>/g, " ") ??
    null;
  const regular = parsePrice(regularRaw);

  const name = decode(app.name) || decode(p?.name) || decode(dp?.name) || decode(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]) || (m1("og:title") || "").replace(/\s*[|–-]\s*[^|–-]+$/, "");
  if (!name) return null;

  const brandLd = typeof p?.brand === "string" ? p.brand : p?.brand?.name;
  const manuBlock = html.match(/class="[^"]*product-manufacturer[^"]*"[^>]*>([\s\S]{0,600}?)<\/(?:div|span)>/i)?.[1] || "";
  const brand =
    decode(app.brand) ||
    decode(brandLd) ||
    m1("brand") ||
    m1("product:brand") ||
    decode(dp?.manufacturer_name) ||
    decode(attr(manuBlock.match(/<img[^>]*>/i)?.[0] || "", "alt")) ||
    decode(manuBlock.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1]) ||
    null;

  const skuish = (v) => (/^\d{8}$|^\d{13}$/.test(String(v ?? "").trim()) ? String(v).trim() : null);
  const ean = cleanEan(
    ...(app.eans || []).map(skuish),
    p?.gtin13, p?.gtin, p?.gtin14, p?.gtin12, p?.gtin8, offer?.gtin13, offer?.gtin,
    dp?.ean13, dp?.upc,
    html.match(/itemprop="gtin1?3?"[^>]*content="(\d+)"/i)?.[1],
    html.match(/EAN\s*:?\s*<\/(?:dt|label|span|b|strong)>\s*<(?:dd|span)[^>]*>\s*(\d{8,14})/i)?.[1],
    skuish(p?.sku), skuish(offer?.sku), skuish(p?.mpn), skuish(dp?.reference),
    skuish(area.match(/class="product-reference"[\s\S]{0,200}?<span[^>]*>\s*([^<]+?)\s*</)?.[1]),
    shop.eanInUrl ? entry.loc.match(/-(\d{8,14})(?:\.html)?\/?$/)?.[1] : null,
  );

  const inStock =
    app.inStock ??
    availability(offer?.availability) ??
    availability(m1("product:availability")) ??
    availability(dp?.availability) ??
    availability(attr(html.match(/<link[^>]*itemprop="availability"[^>]*>/i)?.[0] || "", "href")) ??
    (/class="product-stock out-of-stock/.test(html) ? false : /class="product-stock in-stock/.test(html) ? true : null) ??
    true;

  let categories = breadcrumbs(html, ld.breadcrumb);
  if (!categories.length) categories = [decode(p?.category) || decode(dp?.category_name)].filter(Boolean);

  const id =
    (shop.idPattern && entry.loc.match(shop.idPattern)?.[1]) ||
    String(dp?.id_product ?? "") ||
    entry.loc.match(/\/(\d+)-[^/]*\.html$/)?.[1] ||
    html.match(/name="product_id" value="(\d+)"/)?.[1] ||
    new URL(entry.loc).pathname.slice(1);

  return {
    shop: shop.id,
    id,
    name,
    brand: brand && brand.trim().toLowerCase() !== shop.name.toLowerCase() ? brand.trim() : null,
    ean,
    price,
    regular: regular && regular > price ? regular : null,
    inStock,
    url: entry.loc,
    image: firstImage(app.image, p?.image, offer?.image, meta["og:image"] || [], entry.image),
    categories,
  };
}

const rawFile = (shop) => new URL(`../data/raw/${shop.id}.json`, import.meta.url);

async function loadPrevious(shop) {
  try {
    const data = JSON.parse(await readFile(rawFile(shop), "utf8"));
    return Array.isArray(data?.offers) ? data : null;
  } catch {
    return null;
  }
}

async function save(shop, offers, checked) {
  if (offers.length === 0) {
    console.error(`${shop.id}: ERREUR aucun produit lu, données précédentes conservées`);
    return false;
  }
  await writeFile(rawFile(shop), JSON.stringify({ shop: shop.id, crawledAt: new Date().toISOString(), offers, checked }));
  return true;
}

function sample(list, n) {
  if (!n || n >= list.length) return list;
  return Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]);
}

async function crawlShop(shop, opts) {
  const client = makeClient(shop);
  const robots = await client.get(`${shop.url}/robots.txt`);
  const robotsTxt = robots.body || "";
  const parsedRobots = parseRobots(robotsTxt);
  client.rules = parsedRobots.rules;
  client.delayMs = parsedRobots.delayMs;
  if (!allowed(client.rules, `${shop.url}/`)) return { skipped: "robots.txt interdit le site" };
  const robotsSitemaps = [...robotsTxt.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map((m) => m[1]);
  const all = await listProducts(shop, client, robotsSitemaps);
  const permitted = all.filter((e) => allowed(client.rules, e.loc));
  if (!permitted.length) throw new Error("aucune fiche trouvée dans le sitemap, données précédentes conservées");

  const prev = await loadPrevious(shop);
  const prevByUrl = new Map((prev?.offers || []).map((o) => [o.url, o]));
  const checked = { ...(prev?.checked || {}) };
  for (const o of prev?.offers || []) checked[o.url] ||= prev.crawledAt;
  const priorityOf = (e) => {
    const c = checked[e.loc] || "";
    if (!c) return 0;
    if (e.lastmod && e.lastmod > c) return 1;
    return 2;
  };
  const order = [...permitted].sort((a, b) => priorityOf(a) - priorityOf(b) || (checked[a.loc] || "").localeCompare(checked[b.loc] || ""));
  let targets = opts.limit ? sample(permitted, opts.limit) : order;
  if (opts.maxPerSite) targets = targets.slice(0, opts.maxPerSite);
  console.log(`${shop.id}: ${all.length} fiches dans le sitemap, ${all.length - permitted.length} interdites par robots.txt, ${targets.length} à lire (les moins récentes d'abord), ${prevByUrl.size} produits déjà connus`);

  const visited = new Map();
  const build = () => {
    const now = new Date().toISOString();
    const offers = [];
    const ids = new Set();
    const nextChecked = {};
    for (const e of permitted) {
      const o = visited.has(e.loc) ? visited.get(e.loc) : prevByUrl.get(e.loc);
      if (visited.has(e.loc)) nextChecked[e.loc] = now;
      else if (checked[e.loc]) nextChecked[e.loc] = checked[e.loc];
      if (o && !ids.has(o.id)) {
        ids.add(o.id);
        offers.push(o);
      }
    }
    return { offers, checked: nextChecked };
  };

  let read = 0;
  let failed = 0;
  let blocked = null;
  let stoppedByTime = false;
  for (const [i, entry] of targets.entries()) {
    if (opts.deadline && Date.now() > opts.deadline) {
      stoppedByTime = true;
      break;
    }
    try {
      const res = await client.get(entry.loc);
      const offer = res.body ? parseProduct(shop, entry, res.body) : null;
      if (offer) {
        visited.set(entry.loc, offer);
        read++;
      } else {
        failed++;
        if (res.status === 404 || res.status === 410) visited.set(entry.loc, null);
      }
    } catch (e) {
      if (e instanceof Blocked) {
        blocked = e.message;
        break;
      }
      failed++;
    }
    if ((i + 1) % 50 === 0) console.log(`${shop.id}: ${i + 1}/${targets.length} fiches, ${read} produits lus`);
    if ((i + 1) % SAVE_EVERY === 0) {
      const b = build();
      await save(shop, b.offers, b.checked);
    }
  }
  const b = build();
  const saved = await save(shop, b.offers, b.checked);
  return {
    count: b.offers.length,
    withEan: b.offers.filter((o) => o.ean).length,
    read,
    failed,
    blocked,
    saved,
    stoppedByTime,
  };
}

function option(args, name) {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : 0;
}

async function main() {
  const args = process.argv.slice(2);
  const valued = new Set(["--limit", "--max-per-site", "--minutes"]);
  const limit = option(args, "--limit");
  const maxPerSite = option(args, "--max-per-site");
  const minutes = option(args, "--minutes") || (process.env.GITHUB_ACTIONS ? 85 : 0);
  const deadline = minutes ? Date.now() + minutes * 60000 : 0;
  const only = args.filter((a, i) => !a.startsWith("--") && !valued.has(args[i - 1]));
  const targets = only.length ? htmlShops.filter((s) => only.includes(s.id)) : htmlShops;
  await mkdir(new URL("../data/raw/", import.meta.url), { recursive: true });
  if (minutes) console.log(`Budget : ${minutes} min, les fiches non relues gardent leurs données précédentes.`);
  const results = await Promise.allSettled(targets.map((shop) => crawlShop(shop, { limit, maxPerSite, deadline })));
  console.log("");
  for (const [i, r] of results.entries()) {
    const id = targets[i].id;
    if (r.status === "rejected") console.log(id, `ERREUR ${r.reason?.message}`);
    else if (r.value.skipped) console.log(id, `SAUTÉ : ${r.value.skipped}`);
    else {
      const v = r.value;
      const extra = [v.blocked && `ARRÊT : ${v.blocked}`, v.stoppedByTime && "budget de temps atteint, reprise au prochain passage", !v.saved && "fichier non écrit"].filter(Boolean).join(", ");
      console.log(id, `${v.count} produits (${v.read} relus ce passage), ${v.withEan} avec EAN, ${v.failed} fiches sans données${extra ? `, ${extra}` : ""}`);
    }
  }
}

if (import.meta.main) main();
