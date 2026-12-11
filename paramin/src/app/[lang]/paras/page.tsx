import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { activeShops } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import Breadcrumbs from "@/components/Breadcrumbs";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const n = activeShops().length;
  return {
    title: lang === "ar" ? `${n} بارافارماسي تونسية على الإنترنت مقارنة` : `${n} parapharmacies en ligne en Tunisie comparées`,
    description: lang === "ar" ? "قائمة البارافارماسيات التونسية على الإنترنت اللي نقارنو أسعارها كل يوم." : "La liste des parapharmacies tunisiennes en ligne dont Paramini compare les prix chaque jour : nombre de produits et date de mise à jour.",
    alternates: alternates(lang, "/paras"),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers);
  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.shopsTitle, path: "/paras" }]} />
      <h1 className="text-2xl font-semibold md:text-[28px]">{t.shopsTitle}</h1>
      <p className="mt-1 text-ink-soft">{t.shopsSub}</p>
      <table className="mt-6 w-full text-sm">
        <thead className="border-b border-line text-xs text-ink-soft">
          <tr>
            <th className="py-2.5 pe-4 text-start font-medium">{t.colShop}</th>
            <th className="hidden py-2.5 pe-4 text-start font-medium sm:table-cell">{lang === "ar" ? "الموقع" : "Site"}</th>
            <th className="py-2.5 pe-4 text-end font-medium">{t.suggestProducts}</th>
            <th className="hidden py-2.5 pe-4 text-end font-medium md:table-cell">{t.updated}</th>
            <th className="py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {shops.map((s) => (
            <tr key={s.id} className="hover:bg-mist/60">
              <td className="py-3 pe-4">
                <Link href={`${lp(lang, "/recherche")}?shop=${s.id}`} className="font-medium hover:text-brand hover:underline">
                  {s.name}
                </Link>
              </td>
              <td className="hidden py-3 pe-4 text-ink-soft sm:table-cell" dir="ltr">
                <a href={s.url} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 hover:text-brand">
                  {new URL(s.url).host.replace(/^www\./, "")} <ExternalLink className="h-3 w-3" />
                </a>
              </td>
              <td className="py-3 pe-4 text-end num">{s.offers.toLocaleString("fr-FR")}</td>
              <td className="hidden py-3 pe-4 text-end text-ink-soft md:table-cell">{fmtDate(s.crawledAt, lang, true)}</td>
              <td className="py-3 text-end">
                <Link href={`${lp(lang, "/recherche")}?shop=${s.id}`} className="text-brand hover:underline">
                  {t.seeProducts}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 text-sm text-ink-soft">
        {t.alreadyListed}{" "}
        <Link href={lp(lang, "/ajouter-ma-para")} className="text-brand hover:underline">
          {t.addPara}
        </Link>
      </p>
    </div>
  );
}
