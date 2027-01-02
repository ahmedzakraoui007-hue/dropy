import { campaignCategory, metaSource } from "./lib/campaign";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const LISTING = ["sort", "page", "stock", "brand", "shop", "min", "max", "compare"];

async function refreshSession(req: NextRequest, makeRes: () => NextResponse) {
  let res = makeRes();
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return res;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) req.cookies.set(name, value);
        res = makeRes();
        for (const { name, value, options } of list) res.cookies.set(name, value, options);
      },
    },
  });
  await supabase.auth.getUser();
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const query = req.nextUrl.searchParams;
  if (/^\/(?:ar\/)?paras\/hygiepara\/?$/.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.startsWith("/ar/") ? "/ar/paras" : "/paras";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
  if (query.get("shop") === "hygiepara" && /^\/(?:ar\/)?(?:marque|categorie|recherche)(?:\/|$)/.test(pathname)) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("shop");
    return NextResponse.redirect(url, 308);
  }
  const renamed = pathname.match(/^\/(ar\/)?marque\/(ducray-tunisie-soins-pour-la-peau-et-les-cheveux|ml-para-tunisie\/corps)$/);
  if (renamed) {
    const url = req.nextUrl.clone();
    const ml = renamed[2] === "ml-para-tunisie/corps";
    url.pathname = "/" + (renamed[1] ?? "") + (ml ? "paras/mlpara" : "marque/ducray");
    if (ml) url.searchParams.set("cat", "corps");
    return NextResponse.redirect(url, 308);
  }
  const legacy = pathname.match(/^\/(ar\/)?marque\/(la-grande-para|tunisiepara|ml-para-tunisie|pharmashop)$/);
  if(legacy){
    const url=req.nextUrl.clone();
    const shop=legacy[2]==="la-grande-para"?"lagrandepara":legacy[2]==="ml-para-tunisie"?"mlpara":legacy[2];
    url.pathname="/"+(legacy[1]??"")+"paras/"+shop;
    return NextResponse.redirect(url,308);
  }
  if (req.method === "GET" && (pathname === "/" || pathname === "/ar") &&
      metaSource(query).meta &&
      !query.has("q") && !query.has("code")) {
    const landing = req.nextUrl.clone();
    const category=campaignCategory(query.get("utm_campaign"));
    landing.pathname = (pathname === "/" ? "/comparer" : "/ar/comparer")+(category?"/"+category:"");
    return NextResponse.redirect(landing, { status: 307, headers: { "Cache-Control": "private, no-store" } });
  }
  const aisle = pathname.match(/^\/(ar\/)?guide\/([a-z0-9-]+)(\/liste)?\/?$/);
  if (aisle?.[3]) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/\/liste\/?$/, "");
    return NextResponse.redirect(url, 308);
  }
  if (aisle && LISTING.some((key) => query.has(key))) {
    const url = req.nextUrl.clone();
    url.pathname = `/${aisle[1] ? "ar" : "fr"}/guide/${aisle[2]}/liste`;
    return NextResponse.rewrite(url, { request: req });
  }
  const partnerArea = /^\/(ar\/)?espace-para(\/|$)/.test(pathname);
  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    const makeRes = () => NextResponse.next({ request: req });
    return partnerArea ? refreshSession(req, makeRes) : makeRes();
  }
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    if (pathname.includes("opengraph-image")) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = req.nextUrl.clone();
  url.pathname = `/fr${pathname === "/" ? "" : pathname}`;
  url.search = search;
  const makeRes = () => NextResponse.rewrite(url, { request: req });
  return partnerArea ? refreshSession(req, makeRes) : makeRes();
}

export const config = {
  matcher: ["/((?!_next|api|go|sitemap|robots.txt|icon|apple-icon|favicon|manifest|.*\\.[a-z0-9]+$).*)"],
};
