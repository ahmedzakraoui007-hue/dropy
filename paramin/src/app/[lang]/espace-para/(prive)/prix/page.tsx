import { Download } from "lucide-react";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, positioning } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";
import PartnerTable from "@/components/PartnerTable";

export default async function Prices({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const pos = positioning(shop.id);
  return (
    <div className="space-y-10">
      <a href={`${lp(lang, "/espace-para/export")}?type=prix&shop=${encodeURIComponent(shop.id)}`} className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium hover:border-brand hover:text-brand">
        <Download className="h-4 w-4" />
        {pt.exportCsv}
      </a>
      <section>
        <h2 className="text-lg font-semibold">{pt.lossesTitle}</h2>
        <p className="mb-3 text-sm text-ink-soft">{pt.lossesSub}</p>
        <PartnerTable lines={pos.losses.slice(0, 100)} total={pos.losses.length} pt={pt} lang={lang} mode="loss" />
      </section>
      <section>
        <h2 className="text-lg font-semibold">{pt.winsTitle}</h2>
        <p className="mb-3 text-sm text-ink-soft">{pt.winsSub}</p>
        <PartnerTable lines={pos.wins.slice(0, 100)} total={pos.wins.length} pt={pt} lang={lang} mode="win" />
      </section>
    </div>
  );
}
