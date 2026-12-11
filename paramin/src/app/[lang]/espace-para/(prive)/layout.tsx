import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, LogOut, Search } from "lucide-react";
import { getPT } from "@/lib/i18n-partner";
import { alerts, getPartner, getSubscription, subscriptionState } from "@/lib/partner";
import { supabaseConfigured } from "@/lib/supabase";
import { lp, type Lang } from "@/lib/site";
import { fmtDate } from "@/lib/i18n";
import { getCatalog } from "@/lib/catalog";
import Logo from "@/components/Logo";
import PartnerNav, { MobileMenu, PartnerTitle, ShopSwitch } from "@/components/PartnerNav";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const pt = getPT((await params).lang as Lang);
  return { title: pt.area, robots: { index: false, follow: false } };
}

export default async function PartnerLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const pt = getPT(lang);
  if (!supabaseConfigured()) return <p className="mx-auto max-w-xl px-4 py-14">{pt.notConfigured}</p>;
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const out = (
    <form action={logout}>
      <input type="hidden" name="lang" value={lang} />
      <button className="flex items-center gap-2 text-sm text-ink-soft hover:text-brand">
        <LogOut className="h-4 w-4 rtl:rotate-180" />
        {pt.logout}
      </button>
    </form>
  );
  const first = partner.shops[0];
  if (!first)
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <Logo />
        <p className="mt-6 rounded-md border border-line bg-mist p-5">{pt.notPartner}</p>
        <div className="mt-4">{out}</div>
      </div>
    );

  const base = lp(lang, "/espace-para");
  const [al, sub] = await Promise.all([alerts(partner.supabase, first.id), getSubscription(partner.supabase, first.id)]);
  const st = subscriptionState(sub);
  const tabs = Object.entries(pt.tabs).map(([key, label]) => ({ key, label }));
  const badges = { alertes: al.undercut.length };
  const status = st.kind === "trial" ? pt.stTrial(st.daysLeft) : st.kind === "active" ? pt.stActive(fmtDate(sub!.paid_until, lang)) : st.kind === "expired" ? pt.stExpired : pt.stNone;
  const tone = st.kind === "expired" || (st.kind === "trial" && st.daysLeft <= 7) ? "border-deal/40 bg-deal-tint" : "border-line bg-mist";

  return (
    <div className="min-h-screen bg-paper lg:ps-64">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col border-e border-line bg-paper lg:flex">
        <div className="border-b border-line px-5 py-4">
          <Link href={lp(lang, "/")} aria-label="Paramini">
            <Logo />
          </Link>
          <p className="mt-1 text-xs text-ink-soft">{pt.area}</p>
        </div>
        <div className="px-5 py-3">
          <Suspense fallback={null}>
            <ShopSwitch shops={partner.shops} />
          </Suspense>
        </div>
        <div className="px-4 pb-3">
          <form action={lp(lang, "/espace-para/produits")} className="relative">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input name="q" placeholder={pt.myProductsSearch} className="w-full rounded-lg border border-line py-1.5 pe-2 ps-8 text-sm outline-none focus:border-brand" />
          </form>
        </div>
        <div className="flex-1 overflow-y-auto px-2">
          <Suspense fallback={null}>
            <PartnerNav base={base} tabs={tabs} shops={partner.shops} badges={badges} vertical groups={pt.navGroups} />
          </Suspense>
        </div>
        <div className="space-y-3 border-t border-line p-4">
          <Link href={lp(lang, "/espace-para/abonnement")} className={`block rounded-md border p-3 text-xs ${tone}`}>
            <span className="block font-medium text-ink">{status}</span>
            <span className="text-brand">{pt.stManage}</span>
          </Link>
          <p className="truncate text-xs text-ink-soft" title={partner.user.email ?? ""}>
            {partner.user.email}
          </p>
          <div className="flex items-center justify-between">
            {out}
            <Link href={lp(lang, "/")} className="flex items-center gap-1 text-xs text-ink-soft hover:text-brand">
              {pt.viewSite} <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-line bg-paper lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Link href={lp(lang, "/")} aria-label="Paramini">
            <Logo />
          </Link>
          {out}
        </div>
        <div className="px-4 pb-3">
          <Suspense fallback={null}>
            <MobileMenu base={base} tabs={tabs} shops={partner.shops} badges={badges} groups={pt.navGroups} label={pt.menu} >
              <form action={lp(lang, "/espace-para/produits")} className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input name="q" placeholder={pt.myProductsSearch} className="w-full rounded-lg border border-line py-1.5 pe-2 ps-8 text-sm outline-none focus:border-brand" />
            </form>
            </MobileMenu>
          </Suspense>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="lg:hidden">
            <Suspense fallback={null}>
              <ShopSwitch shops={partner.shops} />
            </Suspense>
          </div>
          <p className="text-xs text-ink-soft">
            {pt.updated} {fmtDate(getCatalog().generatedAt, lang, true)}
          </p>
          <Link href={lp(lang, "/espace-para/abonnement")} className={`rounded-md border px-3 py-1.5 text-xs lg:hidden ${tone}`}>
            {status}
          </Link>
        </div>
        <Suspense fallback={null}>
          <PartnerTitle base={base} labels={pt.tabs} descs={pt.tabDesc} />
        </Suspense>
        {children}
      </div>
    </div>
  );
}
