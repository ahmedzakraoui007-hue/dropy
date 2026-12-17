import Link from "next/link";
import type { Metadata } from "next";
import { Check, Mail } from "lucide-react";
import { getT } from "@/lib/i18n";
import { alternates, lp, CONTACT_EMAIL, type Lang } from "@/lib/site";
import { stats } from "@/lib/catalog";
import Breadcrumbs from "@/components/Breadcrumbs";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const { t } = getT(lang);
  return { title: t.addPara, description: t.addSub, alternates: alternates(lang, "/ajouter-ma-para") };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const s = stats();
  const ar=lang==="ar";
  const root=lp(lang,"/ajouter-ma-para/diagnostic");
  const steps = [
    [t.add1, t.add1d],
    [t.add2, t.add2d],
    [t.add3, t.add3d],
  ] as const;
  return (
    <div className="mx-auto max-w-4xl px-4 py-5">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.addPara, path: "/ajouter-ma-para" }]} />
      <section className="rounded-3xl bg-[#103f35] p-5 text-white sm:p-8">
        <div className="flex flex-wrap justify-between gap-3 text-sm"><b>Paramini Pro</b><Link href={lp(lang,"/espace-para/connexion")} className="underline">{ar?"تسجيل الدخول":"Connexion partenaire"}</Link></div>
        <h1 className="mt-6 max-w-xl text-3xl font-bold">{ar?"اكتشف موقع أسعارك في السوق":"Où se situent vos prix sur le marché tunisien ?"}</h1>
        <p className="mt-3">{ar?"تحليل مجاني من العروض العامة، دون تسجيل.":"Diagnostic gratuit à partir des offres publiques, sans inscription."}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={root} className="rounded-xl bg-white px-4 py-3 font-semibold text-brand-deep">{ar?"تحليل متجري":"Analyser ma boutique"}</Link>
          <Link href={root+"?mode=brand"} className="rounded-xl border border-white/50 px-4 py-3 font-semibold">{ar?"علامة أو موزّع":"Marque ou distributeur"}</Link>
        </div>
      </section>
      <p className="mt-4 text-sm text-ink-soft">{ar?"اختر متجرك أو علامتك في التحليل لمعاينة المنتجات المؤهلة لحملة ممولة وطلب عرض دون التزام.":"Choisissez votre boutique ou votre marque dans le diagnostic pour prévisualiser les produits éligibles à une campagne sponsorisée et demander un devis sans engagement."}</p>
      <h2 className="mt-8 text-xl font-bold">{t.addTitle}</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">{t.addSub}</p>
      <p className="mt-2 text-sm text-ink-soft">{t.homeIntro(s.products.toLocaleString("fr-FR"), s.shops, "").replace(/[^.]*\.\s*$/, "")}</p>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {steps.map(([h, d]) => (
          <div key={h} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
            <p className="font-medium">{h}</p>
            <p className="text-sm leading-relaxed text-ink-soft">{d}</p>
          </div>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="border-b border-line pb-2 text-lg font-semibold">{t.plansTitle}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-line p-5">
            <p className="font-semibold">{t.planFree}</p>
            <p className="mt-1 text-2xl font-semibold num">{t.planFreePrice}</p>
            <ul className="mt-4 space-y-2 text-sm text-ink-soft">
              {t.planFreeItems.map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border-2 border-brand p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{t.planPartner}</p>
              <span className="rounded bg-brand px-2 py-0.5 text-xs font-medium text-paper">{t.planTrial}</span>
            </div>
            <p className="mt-1 text-2xl font-semibold text-brand num">{t.planPartnerPrice}</p>
            <p className="text-xs text-ink-soft">{t.planPartnerAlt}</p>
            <ul className="mt-4 space-y-2 text-sm text-ink-soft">
              {t.planPartnerItems.map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs font-medium text-deal">{t.planLaunch}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-soft">{t.planNote}</p>
        <div className="mt-6 rounded-2xl bg-mist p-5">
          <h3 className="font-bold">{ar?"دراسة السوق للعلامات والموزعين حسب الطلب":"Études sur devis pour marques et distributeurs"}</h3>
          <p className="my-2 text-sm">{ar?"توفّر المنتجات وفوارق الأسعار حسب تشكيلتك ودورية تختارها.":"Suivez la disponibilité de votre gamme et les écarts de prix dans les boutiques référencées. Le devis dépend du nombre de références et de la fréquence des relevés."}</p>
          <Link href={root+"?mode=brand"} className="inline-block py-2 font-semibold text-brand">{ar?"معاينة بيانات علامتي":"Voir les données de ma marque"}</Link>
        </div>
      </section>
      <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(lang === "ar" ? "Paramini : إدراج البارافارماسي متاعي" : "Paramini : référencer ma parapharmacie")}&body=${encodeURIComponent(t.addMsg)}`} className="mt-8 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-medium text-paper hover:bg-brand-deep">
        <Mail className="h-5 w-5" />
        {t.addBtn}
      </a>
      <p className="mt-5 max-w-2xl text-sm text-ink-soft">{t.alreadyListed}</p>
    </div>
  );
}
