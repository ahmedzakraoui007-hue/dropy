import Link from "next/link";
import { Download } from "lucide-react";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSettings, positioning, visibility } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";
import PartnerTable from "@/components/PartnerTable";

const FILTERS = ["quick", "traffic", "followed"] as const;
type Filter = (typeof FILTERS)[number];

export default async function Prices({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string; f?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const f = (FILTERS as readonly string[]).includes(sp.f || "") ? (sp.f as Filter) : null;
  const pos = positioning(shop.id);
  const [settings, vis] = await Promise.all([getSettings(partner.supabase, shop.id), f === "traffic" ? visibility(partner.supabase, shop.id, 30) : null]);
  const followed = new Set(settings.followed);
  let losses = pos.losses;
  if (f === "quick") losses = losses.filter((l) => ((l.mine - l.other) * 100) / l.other < 3).sort((a, b) => (a.mine - a.other) / a.other - (b.mine - b.other) / b.other);
  if (f === "traffic" && vis) losses = losses.filter((l) => vis.impressionsByProduct.has(l.p.id)).sort((a, b) => (vis.impressionsByProduct.get(b.p.id) || 0) - (vis.impressionsByProduct.get(a.p.id) || 0));
  if (f === "followed") losses = losses.filter((l) => followed.has(l.otherShop));
  const href = (x: Filter | null) => {
    const u = new URLSearchParams({ ...(partner.shops.length > 1 ? { shop: shop.id } : {}), ...(x ? { f: x } : {}) });
    const s = u.toString();
    return lp(lang, "/espace-para/prix") + (s ? `?${s}` : "");
  };
  const chips: [Filter | null, string][] = [
    [null, pt.fAll],
    ["quick", pt.fQuick],
    ["traffic", pt.fTraffic],
    ...(followed.size ? [["followed", pt.fFollowed] as [Filter, string]] : []),
  ];

  return (
    <div className="space-y-10">
      <a href={`${lp(lang, "/espace-para/export")}?type=prix&shop=${encodeURIComponent(shop.id)}`} className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium hover:border-brand hover:text-brand">
        <Download className="h-4 w-4" />
        {pt.exportCsv}
      </a>
      <section>
        <h2 className="text-lg font-semibold">{pt.lossesTitle}</h2>
        <p className="mb-3 text-sm text-ink-soft">{pt.lossesSub}</p>
        <div className="mb-3 flex flex-wrap gap-2 text-sm">
          {chips.map(([k, label]) => (
            <Link key={label} href={href(k)} className={`rounded-full border px-3 py-1 ${k === f ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>
              {label}
            </Link>
          ))}
        </div>
        <PartnerTable lines={losses.slice(0, 100)} total={losses.length} pt={pt} lang={lang} mode="loss" />
      </section>
      {f ? null : (
        <section>
          <h2 className="text-lg font-semibold">{pt.winsTitle}</h2>
          <p className="mb-3 text-sm text-ink-soft">{pt.winsSub}</p>
          <PartnerTable lines={pos.wins.slice(0, 100)} total={pos.wins.length} pt={pt} lang={lang} mode="win" />
        </section>
      )}
    </div>
  );
}
