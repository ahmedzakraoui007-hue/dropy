import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner } from "@/lib/partner";
import { supabaseConfigured } from "@/lib/supabase";
import { lp, type Lang } from "@/lib/site";
import { fmtDate } from "@/lib/i18n";
import { getCatalog } from "@/lib/catalog";
import PartnerTabs from "@/components/PartnerTabs";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Espace parapharmacie", robots: { index: false, follow: false } };

export default async function PartnerLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const pt = getPT(lang);
  if (!supabaseConfigured()) return <p className="mx-auto max-w-xl px-4 py-14">{pt.notConfigured}</p>;
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const base = lp(lang, "/espace-para");
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{pt.area}</h1>
          <p className="text-sm text-ink-soft">
            {partner.user.email} · {pt.updated} {fmtDate(getCatalog().generatedAt, lang, true)}
          </p>
        </div>
        <form action={logout}>
          <input type="hidden" name="lang" value={lang} />
          <button className="rounded border border-line px-3 py-1.5 text-sm text-ink-soft hover:border-brand hover:text-brand">{pt.logout}</button>
        </form>
      </div>
      {partner.shops.length ? (
        <>
          <div className="mt-5">
            <Suspense fallback={null}>
              <PartnerTabs base={base} shops={partner.shops} tabs={Object.entries(pt.tabs).map(([key, label]) => ({ key, label }))} />
            </Suspense>
          </div>
          <div className="pt-6">{children}</div>
        </>
      ) : (
        <p className="mt-6 rounded-md border border-line bg-mist p-5">{pt.notPartner}</p>
      )}
    </div>
  );
}
