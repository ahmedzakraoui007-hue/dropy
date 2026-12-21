export type Lang = "fr" | "ar";
export const LANGS: Lang[] = ["fr", "ar"];
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://paramini.tn").replace(/\/$/, "");
export const SITE_NAME = "Paramini";
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "1";
export const CONTACT_EMAIL = "contact@paramini.tn";

export const isLang = (v: string): v is Lang => v === "fr" || v === "ar";
export const lp = (lang: Lang, path: string) => (lang === "ar" ? `/ar${path === "/" ? "" : path}` : path);
export const abs = (lang: Lang, path: string) => `${SITE_URL}${lp(lang, path)}`;

export function alternates(lang: Lang, path: string) {
  return {
    canonical: abs(lang, path),
    languages: { fr: abs("fr", path), ar: abs("ar", path), "x-default": abs("fr", path) },
  };
}

export const fullImage = (url: string) => url.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp|gif)(?:\?|$))/i, "");

const TRACKING_PARAM = /^(?:utm_[a-z0-9_]+|fbclid|gclid|igshid|mc_cid|mc_eid|fb_action_ids|fb_action_types|ref)$/i;
export const hasCatalogFilter = (sp: Record<string, unknown>) => Object.keys(sp).some((k) => !TRACKING_PARAM.test(k));

export function listingSeo(lang: Lang, path: string, sp: Record<string, unknown>, count: number) {
  const { page, ...filters } = sp;
  const clean = !hasCatalogFilter(filters);
  const valid = typeof page === "string" && /^[1-9]\d*$/.test(page) && Number(page) <= Math.ceil(count / 24);
  const paged = clean && valid && Number(page) > 1;
  const url = paged ? path + "?page=" + page : path;
  return {
    url, alternates: alternates(lang, url),
    noindex: !clean || (page !== undefined && !paged),
    suffix: paged ? (lang === "ar" ? " · صفحة " : " · Page ") + page : "",
  };
}
