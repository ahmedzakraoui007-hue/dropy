import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Heart } from "lucide-react";
import { displayPrice, fmt, getProductById, type Product } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import { FAV_COOKIE, parseFavs } from "@/lib/fav";
import ProductCard from "@/components/ProductCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import RefreshOnFav from "@/components/RefreshOnFav";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const { t } = getT(lang);
  return { title: t.favTitle, description: t.favMeta, robots: { index: false, follow: true } };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const favs = parseFavs((await cookies()).get(FAV_COOKIE)?.value);
  const items = favs.map((f) => ({ f, p: getProductById(f.id) })).filter((x): x is { f: (typeof favs)[number]; p: Product } => Boolean(x.p));
  const priced = items.filter((x) => x.p.minPrice != null);
  const total = priced.reduce((a, x) => a + (x.p.minPrice ?? 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <RefreshOnFav />
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.favTitle, path: "/favoris" }]} />
      <div className="mt-2 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#fff0f6] text-[#c2255c]">
          <Heart className="h-5 w-5 fill-[#e64980]" aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t.favTitle}</h1>
          <p className="text-sm text-ink-soft">{t.favSub}</p>
        </div>
      </div>

      {items.length ? (
        <>
          {priced.length >= 2 ? <p className="mt-5 rounded-2xl bg-brand-tint px-4 py-3 font-medium text-brand-deep num">{t.favTotal(priced.length, fmt(total))}</p> : null}
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {items.map(({ f, p }) => {
              const now = displayPrice(p);
              const delta = f.price != null && now != null ? now - f.price : 0;
              return (
                <li key={p.id} className="flex flex-col gap-1.5">
                  <ProductCard p={p} t={t} lang={lang} />
                  {Math.abs(delta) >= 0.5 ? <p className={`rounded-lg px-2 py-1 text-center text-xs font-semibold num ${delta < 0 ? "bg-brand-tint text-brand-deep" : "bg-deal-tint text-deal"}`}>{delta < 0 ? t.favDown(fmt(-delta)) : t.favUp(fmt(delta))}</p> : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-line p-8 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#e64980]" aria-hidden />
          <p className="mx-auto mt-3 max-w-md text-ink-soft">{t.favEmpty}</p>
          <Link href={lp(lang, "/")} className="mt-5 inline-flex rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-deep">
            {t.favEmptyCta}
          </Link>
        </div>
      )}
    </div>
  );
}
