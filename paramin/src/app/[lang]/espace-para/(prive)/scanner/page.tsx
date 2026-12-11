import { redirect } from "next/navigation";
import { Smartphone } from "lucide-react";
import { getT } from "@/lib/i18n";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSubscription, hasProAccess } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";
import Scanner from "@/components/Scanner";

export default async function PartnerScanner({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const { t } = getT(lang);
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const q = partner.shops.length > 1 ? `shop=${encodeURIComponent(shop.id)}&` : "";
  return (
    <div className="max-w-xl">
      <p className="flex items-center gap-2 text-sm text-ink-soft lg:hidden">
        <Smartphone className="h-4 w-4 text-brand" />
        {pt.scanPartnerHint}
      </p>
      <Scanner
        productBase={lp(lang, "/espace-para/produit/")}
        searchBase={lp(lang, "/espace-para/prix")}
        query={q}
        labels={{ start: t.scanStart, stop: t.scanStop, hint: t.scanHint, looking: t.scanLooking, notFound: t.scanNotFound("{code}"), searchInstead: t.scanSearchInstead, noCamera: t.scanNoCamera, manual: t.scanManual, placeholder: t.scanManualPlaceholder, go: t.scanGo }}
      />
      <p className="mt-6 hidden items-center gap-2 text-sm text-ink-soft lg:flex">
        <Smartphone className="h-4 w-4 text-brand" />
        {pt.scanPartnerHint}
      </p>
    </div>
  );
}
