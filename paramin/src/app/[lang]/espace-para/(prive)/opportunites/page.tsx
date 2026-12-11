import Link from "next/link";
import { Download } from "lucide-react";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSubscription, hasProAccess, opportunities } from "@/lib/partner";
import { displayPrice, fmt, type Product } from "@/lib/catalog";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";

function List({ items, lang, pt }: { items: Product[]; lang: Lang; pt: ReturnType<typeof getPT> }) {
  return (
    <ul className="divide-y divide-line rounded-lg border border-line text-sm">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={lp(lang, `/espace-para/produit/${p.slug}`)} className="flex items-center gap-3 px-3 py-2.5 hover:bg-mist/60">
            <span className="h-10 w-10 shrink-0">
              <ProductImage images={p.images} alt="" className="h-full w-full object-contain" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs uppercase text-ink-soft">{p.brand}</span>
              <span className="line-clamp-1" dir="auto">{p.title}</span>
            </span>
            <span className="shrink-0 text-end">
              <span className="block font-semibold num">
                {pt.from} {fmt(displayPrice(p))} DT
              </span>
              <span className="text-xs text-ink-soft">{pt.inStockAt(p.inStockCount)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function Opportunities({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const opp = opportunities(shop.id);
  return (
    <div className="space-y-10">
      <a href={`${lp(lang, "/espace-para/export")}?type=opportunites&shop=${encodeURIComponent(shop.id)}`} className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium hover:border-brand hover:text-brand">
        <Download className="h-4 w-4" />
        {pt.exportCsv}
      </a>
      <section>
        <h2 className="text-lg font-semibold">{pt.missingTitle}</h2>
        <p className="mb-3 text-sm text-ink-soft">
          {pt.missingSub} {pt.showing(Math.min(60, opp.missing.length), opp.missing.length)}
        </p>
        <List items={opp.missing.slice(0, 60)} lang={lang} pt={pt} />
      </section>
      <section id="rupture">
        <h2 className="text-lg font-semibold">{pt.stockTitle}</h2>
        <p className="mb-3 text-sm text-ink-soft">
          {pt.stockSub} {pt.showing(Math.min(60, opp.outOfStock.length), opp.outOfStock.length)}
        </p>
        <List items={opp.outOfStock.slice(0, 60)} lang={lang} pt={pt} />
      </section>
    </div>
  );
}
