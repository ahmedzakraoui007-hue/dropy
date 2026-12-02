export const STORE_ROOT_DOMAIN = (process.env.NEXT_PUBLIC_STORE_ROOT_DOMAIN || "").trim().toLowerCase();

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://dropy.store").trim().replace(/\/+$/, "");

const NON_STORE_SUBDOMAINS = new Set(["www", "app", "api", "admin", "mail", "blog", "seller", "supplier", "creator", "static", "cdn", "paramin"]);

function withLeadingSlash(path: string) {
  if (!path) return "";
  return path.startsWith("/") ? path : `/${path}`;
}

export function storeUrl(slug: string, path = "", customDomain?: string | null) {
  const suffix = withLeadingSlash(path);
  if (customDomain) return `https://${customDomain}${suffix}`;
  return STORE_ROOT_DOMAIN ? `https://${slug}.${STORE_ROOT_DOMAIN}${suffix}` : `${SITE_URL}/${slug}${suffix}`;
}

export function storeDisplayUrl(slug: string, customDomain?: string | null) {
  return storeUrl(slug, "", customDomain).replace(/^https?:\/\//, "");
}

export function isPlatformHost(host: string | null | undefined) {
  const hostname = String(host || "").split(":")[0].toLowerCase();
  if (!hostname || hostname === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(hostname) || hostname.endsWith(".vercel.app")) return true;
  const siteHost = SITE_URL.replace(/^https?:\/\//, "").split("/")[0].toLowerCase();
  if (hostname === siteHost || hostname === `www.${siteHost}`) return true;
  return Boolean(STORE_ROOT_DOMAIN) && (hostname === STORE_ROOT_DOMAIN || hostname.endsWith(`.${STORE_ROOT_DOMAIN}`));
}

export function storeSlugFromHost(host: string | null | undefined): string | null {
  if (!STORE_ROOT_DOMAIN || !host) return null;
  const hostname = host.split(":")[0].toLowerCase();
  if (!hostname.endsWith(`.${STORE_ROOT_DOMAIN}`)) return null;
  const sub = hostname.slice(0, -(STORE_ROOT_DOMAIN.length + 1));
  if (!sub || sub.includes(".") || NON_STORE_SUBDOMAINS.has(sub)) return null;
  return sub;
}

export function storeBasePath(slug: string, pathname: string, hostname: string) {
  if (pathname.startsWith("/preview/")) return `/preview/${slug}`;
  if (storeSlugFromHost(hostname) === slug || !isPlatformHost(hostname)) return "";
  return `/${slug}`;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown) {
  return typeof value === "string" && UUID_REGEX.test(value);
}

export function productKey(product: { id: string; slug?: string | null }) {
  return product.slug || product.id;
}

export function productPath(product: { id: string; slug?: string | null } | string) {
  const key = typeof product === "string" ? product : productKey(product);
  return `/p/${encodeURIComponent(key)}`;
}

export function storeViewHref(slug: string, isActive: boolean | null | undefined, customDomain?: string | null) {
  if (isActive === false) return `/preview/${slug}`;
  if (customDomain) return storeUrl(slug, "", customDomain);
  return STORE_ROOT_DOMAIN ? storeUrl(slug) : `/${slug}`;
}

export function storeAddressAffixes() {
  const siteHost = SITE_URL.replace(/^https?:\/\//, "");
  return STORE_ROOT_DOMAIN ? { prefix: "", suffix: `.${STORE_ROOT_DOMAIN}` } : { prefix: `${siteHost}/`, suffix: "" };
}
