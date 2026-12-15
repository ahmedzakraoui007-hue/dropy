import MarginTool from "@/components/MarginTool";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PiggyBank } from "lucide-react";
import { fmt, getShop } from "@/lib/catalog";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSubscription, hasProAccess, marginRoom } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";

export default async function Marge({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const { room, solo, total } = marginRoom(shop.id);
  const q = partner.shops.length > 1 ? `?shop=${encodeURIComponent(shop.id)}` : "";
  const href = (slug: string) => lp(lang, `/espace-para/produit/${slug}`) + q;

  return (
    <div className="space-y-10">
      <MarginTool ar={lang==="ar"}/>
      <section>
        <div className="flex items-start gap-3 rounded-2xl bg-brand-tint p-4">
          <PiggyBank className="mt-0.5 h-6 w-6 shrink-0 text-brand" />
          <div>
            <p className="font-semibold text-brand-deep num">{pt.margeTotal(room.length, fmt(room.length ? total / room.length : 0))}</p>
            <p className="mt-1 text-sm text-ink-soft">{pt.margeNote}</p>
          </div>
        </div>
        {room.length ? (
          <div className="mt-4 overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-mist text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colProduct}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colYou}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colNext}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colPossible}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colGain}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {room.slice(0, 150).map((r) => (
                  <tr key={r.p.id} className="hover:bg-mist/60">
                    <td className="px-3 py-2.5">
                      <Link href={href(r.p.slug)} className="flex items-center gap-3 hover:text-brand">
                        <span className="h-10 w-10 shrink-0">
                          <ProductImage images={r.p.images} alt="" className="h-full w-full object-contain" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs uppercase text-ink-soft">{r.p.brand}</span>
                          <span className="line-clamp-2" dir="auto">{r.p.title}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-end num">{fmt(r.mine)}</td>
                    <td className="px-3 py-2.5 text-end num">
                      {fmt(r.next)}
                      <span className="block text-xs text-ink-soft">{getShop(r.nextShop)?.name}</span>
                    </td>
                    <td className="px-3 py-2.5 text-end font-semibold num">{fmt(r.possible)}</td>
                    <td className="px-3 py-2.5 text-end font-semibold text-brand num">+{fmt(r.gain)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {room.length > 150 ? <p className="border-t border-line px-3 py-2 text-xs text-ink-soft">{pt.showing(150, room.length)}</p> : null}
          </div>
        ) : (
          <p className="mt-4 rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noResult}</p>
        )}
      </section>

      {solo.length ? (
        <section>
          <h2 className="text-lg font-semibold">{pt.soloTitle}</h2>
          <p className="mb-3 text-sm text-ink-soft">{pt.soloSub}</p>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {solo.slice(0, 60).map((s) => (
              <li key={s.p.id}>
                <Link href={href(s.p.slug)} className="flex h-full items-center gap-3 rounded-lg border border-line p-3 text-sm hover:border-brand">
                  <span className="h-10 w-10 shrink-0">
                    <ProductImage images={s.p.images} alt="" className="h-full w-full object-contain" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2" dir="auto">{s.p.title}</span>
                    <span className="text-xs text-ink-soft num">
                      {fmt(s.mine)} DT · {pt.colListedBy} : {s.listedBy}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
