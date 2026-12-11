import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowDown, ArrowUp, EyeOff, ExternalLink, PackageX, Trophy } from "lucide-react";
import { fmt, getProduct, getShop } from "@/lib/catalog";
import { fmtDate } from "@/lib/i18n";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSettings, productChanges } from "@/lib/partner";
import { toggleExclude } from "../../../actions";
import PriceSimulator from "@/components/PriceSimulator";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";
import ShopAvatar from "@/components/ShopAvatar";

const down = (v: number) => Math.floor(v * 10) / 10;

export default async function PartnerProduct({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang, slug } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const p = getProduct(decodeURIComponent(slug));
  if (!p) notFound();
  const mine = p.offers.find((o) => o.shop === shop.id);
  const inStock = p.offers.filter((o) => o.inStock).sort((a, b) => a.price - b.price);
  const others = inStock.filter((o) => o.shop !== shop.id);
  const rank = mine?.inStock ? inStock.findIndex((o) => o.shop === shop.id) + 1 : 0;
  const best = others[0];
  const [changes, settings] = await Promise.all([productChanges(partner.supabase, p.id, shop.id), getSettings(partner.supabase, shop.id)]);
  const cur = lang === "ar" ? "د.ت" : "DT";
  const hidden = settings.excluded_products.includes(p.id);
  const self = lp(lang, `/espace-para/produit/${p.slug}`) + (partner.shops.length > 1 ? `?shop=${encodeURIComponent(shop.id)}` : "");

  let verdict: { tone: string; text: string; icon: typeof Trophy } | null = null;
  if (!mine) verdict = { tone: "bg-mist text-ink", text: pt.pvNotSold, icon: PackageX };
  else if (!mine.inStock) verdict = { tone: "bg-deal-tint text-deal", text: pt.pvOutMine, icon: PackageX };
  else if (!best) verdict = { tone: "bg-brand-tint text-brand-deep", text: pt.pvSolo, icon: Trophy };
  else if (mine.price <= best.price) {
    const room = down(best.price - 0.1);
    verdict = { tone: "bg-brand-tint text-brand-deep", text: room - mine.price >= 0.5 ? `${pt.pvFirst}. ${pt.pvRoom(fmt(room))}` : pt.pvFirst, icon: Trophy };
  } else verdict = { tone: "bg-deal-tint text-deal", text: `${pt.pvRank(rank, inStock.length)}. ${pt.pvToFirst(fmt(Math.max(0, down(best.price - 0.1))))}`, icon: ArrowDown };
  const Icon = verdict.icon;

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-4">
        <span className="h-24 w-24 shrink-0 rounded-xl border border-line bg-paper p-1.5">
          <ProductImage images={p.images} alt="" className="h-full w-full object-contain" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{p.brand}</p>
          <h1 className="text-xl font-semibold leading-snug" dir="auto">{p.title}</h1>
          {p.ean ? <p className="mt-0.5 text-xs text-ink-soft num">EAN {p.ean}</p> : null}
          <Link href={lp(lang, `/produit/${p.slug}`)} target="_blank" className="mt-2 inline-flex items-center gap-1 text-sm text-brand hover:underline">
            {pt.pvPublic} <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <p className={`flex items-start gap-2 rounded-xl px-4 py-3 font-medium num ${verdict.tone}`}>
        <Icon className="mt-0.5 h-5 w-5 shrink-0" />
        {verdict.text}
      </p>

      {mine?.inStock && others.length ? (
        <PriceSimulator
          mine={mine.price}
          others={others.map((o) => o.price)}
          labels={{ title: pt.simTitle, help: pt.simHelp, first: pt.simFirst("{gap}"), tie: pt.simTie, rank: pt.simRank("{r}", "{n}", "{gap}"), diff: pt.simDiff("{d}") }}
        />
      ) : null}

      <section>
        <h2 className="mb-3 text-lg font-semibold">{pt.pvOffers}</h2>
        <ul className="divide-y divide-line rounded-lg border border-line text-sm">
          {[...inStock, ...p.offers.filter((o) => !o.inStock)].map((o, i) => {
            const me = o.shop === shop.id;
            const promo = o.inStock && o.regular && o.regular > o.price * 1.03 ? Math.round(((o.regular - o.price) * 100) / o.regular) : 0;
            return (
              <li key={o.shop} className={`flex items-center gap-3 px-3 py-2.5 ${me ? "bg-brand-tint/60" : ""} ${o.inStock ? "" : "opacity-60"}`}>
                <span className="w-6 text-center text-xs font-semibold text-ink-soft num">{o.inStock ? i + 1 : "–"}</span>
                <ShopAvatar id={o.shop} name={getShop(o.shop)?.name ?? o.shop} size={28} />
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={me ? "font-semibold" : ""}>{getShop(o.shop)?.name ?? o.shop}</span>
                  {me ? <span className="whitespace-nowrap rounded bg-brand px-1.5 py-0.5 text-[11px] font-semibold text-white">{pt.pvYou}</span> : null}
                  {promo ? <span className="whitespace-nowrap rounded bg-deal-tint px-1.5 py-0.5 text-[11px] font-semibold text-deal">{pt.pvPromo} −{promo} %</span> : null}
                  {!o.inStock ? <span className="text-xs text-ink-soft">{pt.pvOut}</span> : null}
                </span>
                <span className="shrink-0 text-end num">
                  <span className="font-semibold">{fmt(o.price)} {cur}</span>
                  {promo ? <span className="block text-xs text-ink-soft line-through">{fmt(o.regular!)}</span> : null}
                </span>
                {/^https?:\/\//i.test(o.url) ? (
                  <a href={o.url} target="_blank" rel="noopener noreferrer nofollow" aria-label={getShop(o.shop)?.name ?? o.shop} className="text-ink-soft hover:text-brand">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">{pt.pvChanges}</h2>
        {changes.length ? (
          <ul className="divide-y divide-line rounded-lg border border-line text-sm">
            {changes.slice(0, 40).map((c, i) => {
              const back = c.old_in_stock === false && c.new_in_stock;
              const out = c.old_in_stock && c.new_in_stock === false;
              const o = c.old_price == null ? null : Number(c.old_price);
              const n = c.new_price == null ? null : Number(c.new_price);
              const dir = o != null && n != null ? Math.sign(n - o) : 0;
              return (
                <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                  <span className="w-24 shrink-0 text-xs text-ink-soft">{fmtDate(c.changed_at, lang)}</span>
                  <span className={`flex-1 ${c.shop === shop.id ? "font-semibold" : ""}`}>{getShop(c.shop)?.name ?? c.shop}</span>
                  {out ? (
                    <span className="text-deal">{pt.pvWentOut}</span>
                  ) : back ? (
                    <span className="text-brand">{pt.pvBackStock}{n != null ? ` · ${fmt(n)} ${cur}` : ""}</span>
                  ) : (
                    <span className={`flex items-center gap-1 num ${dir < 0 ? "text-brand" : dir > 0 ? "text-deal" : ""}`}>
                      {dir < 0 ? <ArrowDown className="h-3.5 w-3.5" /> : dir > 0 ? <ArrowUp className="h-3.5 w-3.5" /> : null}
                      {o != null ? <span className="text-ink-soft line-through">{fmt(o)}</span> : null}
                      {n != null ? <span className="font-semibold">{fmt(n)} {cur}</span> : null}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.pvNoChanges}</p>
        )}
      </section>
      {mine ? (
        <form action={toggleExclude} className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-line p-4 text-sm">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="shop" value={shop.id} />
          <input type="hidden" name="product" value={p.id} />
          <input type="hidden" name="back" value={self} />
          <EyeOff className="h-4 w-4 shrink-0 text-ink-soft" />
          <span className="min-w-0 flex-1 text-ink-soft">{hidden ? pt.pvHiddenNote : pt.pvHideHelp}</span>
          <button className={`rounded-md border px-3 py-1.5 font-medium ${hidden ? "border-brand text-brand hover:bg-brand-tint" : "border-line hover:border-deal hover:text-deal"}`}>{hidden ? pt.pvShow : pt.pvHide}</button>
        </form>
      ) : null}
    </div>
  );
}
