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
