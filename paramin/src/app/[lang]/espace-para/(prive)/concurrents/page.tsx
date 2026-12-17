import {priorityCategories} from "@/lib/commercial-metrics";
import {getShopSettings} from "@/lib/shop-settings";
import {getT} from "@/lib/i18n";
import {assess} from "@/lib/quality";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { competitorsOf, getPartner, getSettings, getSubscription, hasProAccess, versus } from "@/lib/partner";
import { toggleFollow } from "../../actions";
import { fmt, getShop } from "@/lib/catalog";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";

export default async function Competitors({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string; vs?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const q = (extra: Record<string, string>) => {
    const u = new URLSearchParams({ ...(partner.shops.length > 1 ? { shop: shop.id } : {}), ...extra });
    const s = u.toString();
    return s ? `?${s}` : "";
  };
  const base = lp(lang, "/espace-para/concurrents");

  if (sp.vs && sp.vs!==shop.id && getShop(sp.vs)) {
    const settings=await getShopSettings();
    const rows=versus(shop.id,sp.vs).filter(r=>{
      const {offers,conflict,unusual}=assess(r.p,settings);
      return !conflict&&!unusual&&offers.includes(r.mine)&&offers.includes(r.theirs);
    });
    const groups=priorityCategories(rows);
    const {t}=getT(lang);
    const ar=lang==="ar";
    const name = getShop(sp.vs)!.name;
    return (
      <div>
        <Link href={base + q({})} className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {pt.allCompetitors}
        </Link>
        <h2 className="mt-2 text-lg font-semibold">{pt.vsTitle(name)}</h2>
        {groups.length>0&&<section className="my-4 rounded-2xl bg-brand-tint p-4">
          <h3 className="font-bold text-brand-deep">{ar?"أقسام تستحق المراجعة":"Catégories à examiner"}</h3>
          <p className="my-2 text-sm">{ar?"حسب عدد المنتجات الأرخص عند المنافس. الفارق الوسيط دون التوصيل، من 3 منتجات.":"Par nombre de références moins chères chez le concurrent. Écart médian hors livraison sur au moins trois références."}</p>
          {groups.map(g=><div key={g.category} className="flex flex-wrap justify-between gap-2 border-t border-brand/20 py-2">
            <span>{t.catNames[g.category]??g.category} · {g.n}</span><strong><bdi>+{fmt(g.median)} {ar?"د.ت":"DT"}</bdi></strong>
          </div>)}
        </section>}
        <p className="mb-3 text-sm text-ink-soft">{pt.showing(Math.min(100, rows.length), rows.length)}</p>
        <ul className="divide-y divide-line rounded-lg border border-line text-sm">
          {rows.slice(0, 100).map((r) => (
            <li key={r.p.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
              <span className="h-10 w-10 shrink-0">
                <ProductImage images={r.p.images} alt="" className="h-full w-full object-contain" />
              </span>
              <Link href={lp(lang, `/espace-para/produit/${r.p.slug}`)} className="min-w-0 flex-1 basis-[calc(100%-3.25rem)] hover:text-brand sm:basis-0">
                <span className="block text-xs uppercase text-ink-soft">{r.p.brand}</span>
                <span className="line-clamp-2" dir="auto">
                  {r.p.title}
                </span>
              </Link>
              <span className="ms-[3.25rem] text-end text-xs sm:ms-0">
                <span className="block text-ink-soft">{pt.colYou}</span>
                <span className="text-sm font-semibold num">{fmt(r.mine.price)}</span>
              </span>
              <span className="text-end text-xs">
                <span className="block text-ink-soft">{name}</span>
                <span className="text-sm num">{fmt(r.theirs.price)}</span>
              </span>
              <span className="ms-auto min-w-20 text-end text-sm font-semibold text-deal num sm:ms-0">+{fmt(r.diff)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const settings = await getSettings(partner.supabase, shop.id);
  const followed = new Set(settings.followed);
  const rows = competitorsOf(shop.id).sort((a, b) => Number(followed.has(b.shop)) - Number(followed.has(a.shop)));
  return (
    <div>
      <p className="mb-3 text-xs text-ink-soft">{pt.followHint}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((r) => {
          const theyPct = Math.round((r.theyCheaper * 100) / r.common);
          const youPct = Math.round((r.youCheaper * 100) / r.common);
          return (
            <div key={r.shop} className={`rounded-lg border p-4 ${followed.has(r.shop) ? "border-brand" : "border-line"}`}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">
                  {r.name}
                  {followed.has(r.shop) ? <span className="ms-2 rounded bg-brand-tint px-1.5 py-0.5 text-[11px] font-medium text-brand">{pt.followedTag}</span> : null}
                </p>
                <p className="text-xs text-ink-soft num">
                  {r.common} {pt.colCommon.toLowerCase()}
                </p>
              </div>
              <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-mist" dir="ltr">
                <span className="bg-deal" style={{ width: `${theyPct}%` }} />
                <span className="bg-brand" style={{ width: `${youPct}%` }} />
              </div>
              <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <dt className="text-ink-soft">{pt.colTheyCheaper}</dt>
                  <dd className="text-sm font-semibold text-deal num">{theyPct} %</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">{pt.colYouCheaper}</dt>
                  <dd className="text-sm font-semibold text-brand num">{youPct} %</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">{pt.colDiff}</dt>
                  <dd className={`text-sm font-semibold num ${r.diffPct < 0 ? "text-deal" : "text-brand"}`}>
                    {r.diffPct > 0 ? "+" : ""}
                    {r.diffPct} %
                  </dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                {r.theyCheaper ? (
                  <Link href={base + q({ vs: r.shop })} className="text-sm text-brand hover:underline">
                    {pt.seeDetail} ({r.theyCheaper})
                  </Link>
                ) : (
                  <span />
                )}
                <form action={toggleFollow}>
                  <input type="hidden" name="lang" value={lang} />
                  <input type="hidden" name="shop" value={shop.id} />
                  <input type="hidden" name="target" value={r.shop} />
                  <input type="hidden" name="back" value={base + q({})} />
                  <button disabled={!followed.has(r.shop) && followed.size >= 8} className={`rounded border px-2.5 py-1 text-xs disabled:opacity-40 ${followed.has(r.shop) ? "border-line text-ink-soft hover:border-deal hover:text-deal" : "border-brand text-brand hover:bg-brand-tint"}`}>
                    {followed.has(r.shop) ? pt.unfollow : pt.follow}
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
