import Link from "next/link";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { alerts, getPartner, type Alert } from "@/lib/partner";
import { fmt, getShop } from "@/lib/catalog";
import { fmtDate } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";

function Group({ title, sub, items, tone, lang, pt }: { title: string; sub: string; items: Alert[]; tone: string; lang: Lang; pt: ReturnType<typeof getPT> }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        {title}
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold num ${tone}`}>{items.length}</span>
      </h2>
      <p className="mb-3 text-sm text-ink-soft">{sub}</p>
      <ul className="divide-y divide-line rounded-lg border border-line text-sm">
        {items.slice(0, 80).map((a) => (
          <li key={`${a.p.id}-${a.shop}`} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
            <span className="h-10 w-10 shrink-0">
              <ProductImage images={a.p.images} alt="" className="h-full w-full object-contain" />
            </span>
            <Link href={lp(lang, `/produit/${a.p.slug}`)} target="_blank" className="min-w-0 flex-1 basis-[calc(100%-3.25rem)] hover:text-brand sm:basis-0">
              <span className="block text-xs uppercase text-ink-soft">{a.p.brand}</span>
              <span className="line-clamp-2" dir="auto">
                {a.p.title}
              </span>
            </Link>
            <span className="ms-[3.25rem] text-xs sm:ms-0">
              <span className="block text-ink-soft">
                {getShop(a.shop)?.name ?? a.shop} · {fmtDate(a.at, lang)}
              </span>
              {a.kind === "outOfStock" ? null : (
                <span className="num">
                  <b className="text-sm font-semibold">{fmt(a.newPrice)}</b>{" "}
                  {a.oldPrice != null && a.oldPrice !== a.newPrice ? <s className="text-ink-soft">{fmt(a.oldPrice)}</s> : null}
                </span>
              )}
            </span>
            <span className="ms-auto min-w-20 text-end text-xs sm:ms-0">
              <span className="block text-ink-soft">{pt.alYou}</span>
              <span className="text-sm font-semibold num">{fmt(a.mine)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Alerts({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const a = await alerts(partner.supabase, shop.id);
  return (
    <div className="space-y-10">
      <p className="max-w-3xl text-sm text-ink-soft">{pt.alertsSub}</p>
      {a.total ? null : <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.alertsEmpty}</p>}
      <Group title={pt.alUndercut} sub={pt.alUndercutSub} items={a.undercut} tone="bg-deal-tint text-deal" lang={lang} pt={pt} />
      <Group title={pt.alOut} sub={pt.alOutSub} items={a.outOfStock} tone="bg-brand-tint text-brand" lang={lang} pt={pt} />
      <Group title={pt.alRise} sub={pt.alRiseSub} items={a.rise} tone="bg-brand-tint text-brand" lang={lang} pt={pt} />
      <Group title={pt.alDrop} sub={pt.alDropSub} items={a.drop} tone="bg-mist text-ink-soft" lang={lang} pt={pt} />
    </div>
  );
}
