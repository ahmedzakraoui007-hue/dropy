import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSettings } from "@/lib/partner";
import { lp, SITE_URL, type Lang } from "@/lib/site";
import { getProductById } from "@/lib/catalog";
import { saveSettings } from "../../actions";

export default async function SettingsPage({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string; ok?: string; err?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const s = await getSettings(partner.supabase, shop.id);
  const excludedLines = s.excluded_products.map((id) => {
    const p = getProductById(id);
    return p ? `${SITE_URL}/produit/${p.slug}` : id;
  });
  const field = "w-full rounded-md border border-line px-3 py-2 outline-none focus:border-brand";
  return (
    <form action={saveSettings} className="max-w-2xl space-y-6">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="shop" value={shop.id} />
      <div>
        <h2 className="text-lg font-semibold">{pt.settingsTitle}</h2>
        <p className="text-sm text-ink-soft">{pt.settingsSub}</p>
      </div>
      {sp.ok ? <p className="rounded-md border border-brand bg-brand-tint p-3 text-sm">{pt.saved}</p> : null}
      {sp.err ? <p className="rounded-md border border-alert p-3 text-sm text-alert">{pt.saveError}</p> : null}
      <div>
        <label htmlFor="free" className="block text-sm font-medium">
          {pt.freeShipping}
        </label>
        <input id="free" name="free_shipping_from" inputMode="decimal" defaultValue={s.free_shipping_from ?? ""} dir="ltr" className={`${field} mt-1 max-w-48`} />
        <p className="mt-1 text-xs text-ink-soft">{pt.freeShippingHelp}</p>
      </div>
      <div>
        <label htmlFor="phone" className="block text-sm font-medium">
          {pt.phone}
        </label>
        <input id="phone" name="phone" defaultValue={s.phone ?? ""} dir="ltr" maxLength={30} className={`${field} mt-1 max-w-64`} />
      </div>
      <div>
        <label htmlFor="excluded" className="block text-sm font-medium">
          {pt.excluded}
        </label>
        <textarea id="excluded" name="excluded" rows={6} defaultValue={excludedLines.join("\n")} dir="ltr" className={`${field} mt-1 font-mono text-xs`} />
        <p className="mt-1 text-xs text-ink-soft">{pt.excludedHelp}</p>
      </div>
      <button className="rounded-md bg-brand px-5 py-2.5 font-medium text-paper hover:bg-brand-deep">{pt.save}</button>
    </form>
  );
}
