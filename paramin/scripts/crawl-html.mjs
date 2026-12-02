import { writeFile, mkdir } from "node:fs/promises";
import { decode, extractEan } from "./crawl.mjs";
import { htmlShops } from "./shops-html.mjs";

const UA = "Mozilla/5.0 (compatible; ParaminBot/0.1; comparateur de prix parapharmacie Tunisie)";
const DELAY_MS = 1600;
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
      if (!lastWasAgent) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (current && (key === "allow" || key === "disallow") && value) current.rules.push({ allow: key === "allow", path: value });
    }
  }
  const own = groups.filter((g) => g.agents.some((a) => a !== "*" && "paraminbot".includes(a)));
  const chosen = own.length ? own : groups.filter((g) => g.agents.includes("*"));
  return chosen.flatMap((g) => g.rules).map((r) => ({
    ...r,
    re: new RegExp("^" + r.path.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$|\$$/, "$")),
  }));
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
    requests: 0,
    async get(url, attempt = 1, hops = 0) {
      if (!allowed(client.rules, url)) return { status: 0, url, body: null, disallowed: true };
      const wait = last + DELAY_MS - Date.now();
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
      .map((b) => ({ loc: clean(b.match(/<loc>([\s\S]*?)<\/loc>/i)?.[1]), image: clean(b.match(/<image:loc>([\s\S]*?)<\/image:loc>/i)?.[1]) || null }))
      .filter((e) => e.loc),
  };
}

async function listProducts(shop, client, robotsSitemaps) {
  const queue = [...new Set([...robotsSitemaps, ...shop.sitemaps])];
  const seen = new Set();
  const products = new Map();
  while (queue.length) {
    const sm = queue.shift();
    if (seen.has(sm)) continue;
    seen.add(sm);
    const { body } = await client.get(sm);
    if (!body || !/<(urlset|sitemapindex)/i.test(body)) continue;
    const { isIndex, entries } = sitemapEntries(body);
    if (isIndex) {
      for (const e of entries) if (!shop.childSitemap || shop.childSitemap.test(e.loc)) queue.push(e.loc);
      continue;
    }
    for (const e of entries) {
      if (!shop.productUrl.test(e.loc)) continue;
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
  const starts = ["js-product-prices", 'class="product-prices', "price-group", 'class="product-price-group'].map((k) => html.indexOf(k, body)).filter((i) => i >= 0);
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
    const nav = html.match(/<(?:nav|ol|ul)[^>]*class="[^"]*breadcrumb[^"]*"[^>]*>([\s\S]*?)<\/(?:nav|ol|ul)>/i)?.[1] || "";
    names = [...nav.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => decode(m[1]));
  }
  names = names.filter(Boolean);
  if (names.length && /^(accueil|home|الرئيسية)$/i.test(names[0])) names = names.slice(1);
  return names.slice(0, -1).filter((n) => n.length < 80);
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

  const currency = offer?.priceCurrency || m1("product:price:currency");
  if (currency && !/^(TND|DT)$/i.test(currency)) return null;

  const htmlPrice =
    textPrice(area, "product-price-new") ??
    attr(area.match(/<[^>]*class=["'][^"']*current-price-value[^"']*["'][^>]*>/)?.[0] || "", "content") ??
    attr(area.match(/<[^>]*itemprop="price"[^>]*>/)?.[0] || "", "content") ??
    textPrice(area, "current-price") ??
    textPrice(area, "product__price") ??
    textPrice(area, "product-price") ??
    null;
  const ldPrice = offer?.price ?? offer?.lowPrice ?? null;
  const candidates = shop.platform === "opencart" ? [htmlPrice, ldPrice] : [ldPrice, htmlPrice, dp?.price_amount, m1("product:price:amount")];
  const price = candidates.map(parsePrice).find(Boolean) ?? null;
  if (!price) return null;

  const regularRaw =
    (dp?.has_discount ? dp?.regular_price_amount ?? dp?.regular_price : null) ??
    textPrice(area, "product-price-old") ??
    textPrice(area, "product__regular-price") ??
    textPrice(area, "regular-price") ??
    null;
  const regular = parsePrice(regularRaw);

  const name = decode(p?.name) || decode(dp?.name) || decode(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]) || (m1("og:title") || "").replace(/\s*[|–-]\s*[^|–-]+$/, "");
  if (!name) return null;

  const brandLd = typeof p?.brand === "string" ? p.brand : p?.brand?.name;
  const manuBlock = html.match(/class="[^"]*product-manufacturer[^"]*"[^>]*>([\s\S]{0,600}?)<\/(?:div|span)>/i)?.[1] || "";
  const brand =
    decode(brandLd) ||
    m1("brand") ||
    m1("product:brand") ||
    decode(dp?.manufacturer_name) ||
    decode(attr(manuBlock.match(/<img[^>]*>/i)?.[0] || "", "alt")) ||
    decode(manuBlock.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1]) ||
    null;

  const skuish = (v) => (/^\d{8}$|^\d{13}$/.test(String(v ?? "").trim()) ? String(v).trim() : null);
  const ean = cleanEan(
    p?.gtin13, p?.gtin, p?.gtin14, p?.gtin12, p?.gtin8, offer?.gtin13, offer?.gtin,
    dp?.ean13, dp?.upc,
    html.match(/itemprop="gtin1?3?"[^>]*content="(\d+)"/i)?.[1],
    html.match(/EAN\s*:?\s*<\/(?:dt|label|span|b|strong)>\s*<(?:dd|span)[^>]*>\s*(\d{8,14})/i)?.[1],
    skuish(p?.sku), skuish(offer?.sku), skuish(p?.mpn), skuish(dp?.reference),
    skuish(area.match(/class="product-reference"[\s\S]{0,200}?<span[^>]*>\s*([^<]+?)\s*</)?.[1]),
    shop.eanInUrl ? entry.loc.match(/-(\d{8,14})\.html$/)?.[1] : null,
  );

  const inStock =
    availability(offer?.availability) ??
    availability(m1("product:availability")) ??
    availability(dp?.availability) ??
    availability(attr(html.match(/<link[^>]*itemprop="availability"[^>]*>/i)?.[0] || "", "href")) ??
    (/class="product-stock out-of-stock/.test(html) ? false : /class="product-stock in-stock/.test(html) ? true : null) ??
    true;

  let categories = breadcrumbs(html, ld.breadcrumb);
  if (!categories.length) categories = [decode(p?.category) || decode(dp?.category_name)].filter(Boolean);

  const id =
    String(dp?.id_product ?? "") ||
    entry.loc.match(/\/(\d+)-[^/]*\.html$/)?.[1] ||
    html.match(/name="product_id" value="(\d+)"/)?.[1] ||
    new URL(entry.loc).pathname.slice(1);

  return {
    shop: shop.id,
    id,
    name,
    brand: brand ? brand.trim() : null,
    ean,
    price,
    regular: regular && regular > price ? regular : null,
    inStock,
    url: entry.loc,
    image: firstImage(p?.image, offer?.image, meta["og:image"] || [], entry.image),
    categories,
  };
}

async function save(shop, offers) {
  await writeFile(new URL(`../data/raw/${shop.id}.json`, import.meta.url), JSON.stringify({ shop: shop.id, crawledAt: new Date().toISOString(), offers }));
}

function sample(list, n) {
  if (!n || n >= list.length) return list;
  return Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]);
}

async function crawlShop(shop, limit) {
  const client = makeClient(shop);
  const robots = await client.get(`${shop.url}/robots.txt`);
  const robotsTxt = robots.body || "";
  client.rules = parseRobots(robotsTxt);
  if (!allowed(client.rules, `${shop.url}/`)) return { skipped: "robots.txt interdit le site" };
  const robotsSitemaps = [...robotsTxt.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map((m) => m[1]);
  const all = await listProducts(shop, client, robotsSitemaps);
  const permitted = all.filter((e) => allowed(client.rules, e.loc));
  const targets = sample(permitted, limit);
  console.log(`${shop.id}: ${all.length} fiches dans le sitemap, ${all.length - permitted.length} interdites par robots.txt, ${targets.length} à lire`);
  const offers = [];
  const seen = new Set();
  let failed = 0;
  let blocked = null;
  for (const [i, entry] of targets.entries()) {
    try {
      const { body } = await client.get(entry.loc);
      const offer = body ? parseProduct(shop, entry, body) : null;
      if (offer && !seen.has(offer.id)) {
        seen.add(offer.id);
        offers.push(offer);
      } else if (!offer) failed++;
    } catch (e) {
      if (e instanceof Blocked) {
        blocked = e.message;
        break;
      }
      failed++;
    }
    if ((i + 1) % 50 === 0) console.log(`${shop.id}: ${i + 1}/${targets.length} fiches, ${offers.length} produits`);
    if ((i + 1) % SAVE_EVERY === 0) await save(shop, offers);
  }
  await save(shop, offers);
  return { count: offers.length, withEan: offers.filter((o) => o.ean).length, failed, blocked, requests: client.requests };
}

async function main() {
  const args = process.argv.slice(2);
  const li = args.indexOf("--limit");
  const limit = li >= 0 ? Number(args[li + 1]) : 0;
  const only = args.filter((a, i) => !a.startsWith("--") && !(li >= 0 && i === li + 1));
  const targets = only.length ? htmlShops.filter((s) => only.includes(s.id)) : htmlShops;
  await mkdir(new URL("../data/raw/", import.meta.url), { recursive: true });
  const results = await Promise.allSettled(targets.map((shop) => crawlShop(shop, limit)));
  console.log("");
  for (const [i, r] of results.entries()) {
    const id = targets[i].id;
    if (r.status === "rejected") console.log(id, `ERREUR ${r.reason?.message}`);
    else if (r.value.skipped) console.log(id, `SAUTÉ : ${r.value.skipped}`);
    else console.log(id, `${r.value.count} produits, ${r.value.withEan} avec EAN, ${r.value.failed} fiches sans données${r.value.blocked ? `, ARRÊT : ${r.value.blocked}` : ""}`);
  }
}

if (import.meta.main) main();
