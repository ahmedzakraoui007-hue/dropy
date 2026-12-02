import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/ar" || pathname.startsWith("/ar/")) return NextResponse.next();
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    if (pathname.includes("opengraph-image")) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = req.nextUrl.clone();
  url.pathname = `/fr${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next|api|go|sitemap|robots.txt|icon|apple-icon|favicon|manifest|.*\\.[a-z0-9]+$).*)"],
};
