import Link from "next/link";
import { redirect } from "next/navigation";
import { fmt, getShop, type Product } from "@/lib/catalog";
import { getPT } from "@/lib/i18n-partner";
import { competitorPromos, getPartner, getSubscription, hasProAccess } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";
import ShopAvatar from "@/components/ShopAvatar";

function Item({ p, href }: { p: Product; href: string }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-3 hover:text-brand">
      <span className="h-10 w-10 shrink-0">
        <ProductImage images={p.images} alt="" className="h-full w-full object-contain" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs uppercase text-ink-soft">{p.brand}</span>
        <span className="line-clamp-2" dir="auto">{p.title}</span>
      </span>
    </Link>
  );
}

export default async function Promos({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const { campaigns, beatsYou } = await competitorPromos(partner.supabase, shop.id);
  const q = partner.shops.length > 1 ? `?shop=${encodeURIComponent(shop.id)}` : "";
  const href = (slug: string) => lp(lang, `/espace-para/produit/${slug}`) + q;
  const name = (id: string) => getShop(id)?.name ?? id;

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-lg font-semibold">{pt.campTitle}</h2>
        <p className="mb-3 text-sm text-ink-soft">{pt.campSub}</p>
        {campaigns.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {campaigns.slice(0, 20).map((c) => (
              <details key={`${c.shop}|${c.brand}`} className="group rounded-lg border border-line">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-3">
                  <ShopAvatar id={c.shop} name={name(c.shop)} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {name(c.shop)} · {c.brand}
                    </span>
                    <span className="text-sm text-ink-soft num">{pt.campLine(c.items.length, Math.round(c.avg))}</span>
                  </span>
                  <span className="text-ink-soft transition group-open:rotate-180">⌄</span>
                </summary>
                <ul className="divide-y divide-line border-t border-line text-sm">
                  {c.items.slice(0, 30).map((x) => (
                    <li key={x.p.id} className="flex items-center gap-3 px-3 py-2">
                      <span className="min-w-0 flex-1">
                        <Item p={x.p} href={href(x.p.slug)} />
                      </span>
                      <span className="text-end num">
                        <span className="font-semibold">{fmt(x.now)}</span> <span className="text-xs text-ink-soft line-through">{fmt(x.old)}</span>
                        <span className={`block text-xs ${x.mine != null && x.now < x.mine ? "font-medium text-deal" : "text-ink-soft"}`}>
                          {pt.colYou} : {x.mine != null ? fmt(x.mine) : pt.pvOut}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        ) : (
          <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.campNone}</p>
        )}
      </section>

      {beatsYou.length ? (
        <section>
          <h2 className="text-lg font-semibold">{pt.beatsTitle}</h2>
          <p className="mb-3 text-sm text-ink-soft">{pt.beatsSub}</p>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-mist text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colProduct}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colShops}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colPromo}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colYou}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {beatsYou.slice(0, 100).map((x) => (
                  <tr key={`${x.p.id}-${x.shop}`} className="hover:bg-mist/60">
                    <td className="px-3 py-2.5">
                      <Item p={x.p} href={href(x.p.slug)} />
                    </td>
                    <td className="px-3 py-2.5">
                      {name(x.shop)}
                      {x.others ? <span className="block text-xs text-ink-soft num">{pt.beatsOthers(x.others)}</span> : null}
                    </td>
                    <td className="px-3 py-2.5 text-end num">
                      <span className="font-semibold">{fmt(x.price)}</span>
                      <span className="ms-1.5 whitespace-nowrap rounded bg-deal-tint px-1.5 py-0.5 text-xs font-semibold text-deal">−{Math.round(x.pct)} %</span>
                      <span className="block text-xs text-ink-soft line-through">{fmt(x.regular)}</span>
                    </td>
                    <td className="px-3 py-2.5 text-end num">{x.mine != null ? fmt(x.mine) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {beatsYou.length > 100 ? <p className="border-t border-line px-3 py-2 text-xs text-ink-soft">{pt.showing(100, beatsYou.length)}</p> : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
