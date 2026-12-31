import type { Metadata } from "next";
import Link from "next/link";
import { stats } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, lp, SITE_NAME, SITE_URL, type Lang } from "@/lib/site";
import { about, observatory } from "@/content/geo";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: about[lang].title, description: about[lang].description, alternates: alternates(lang, "/a-propos") };
}

export default async function About({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const s = stats();
  const a = about[lang];
  const v = { products: s.products.toLocaleString("fr-FR"), shops: s.shops, gap: s.gap, date: fmtDate(s.generatedAt, lang), compared: s.compared.toLocaleString("fr-FR") };
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: a.nav }]} />
      <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{a.title}</h1>
      {a.sections(v).map((sec) => (
        <section key={sec.h} className="mt-8">
          <h2 className="text-lg font-semibold">{sec.h}</h2>
          {sec.p.map((x) => (
            <p key={x} className="mt-2 leading-relaxed text-ink-soft">
              {x}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-8">
        <Link href={lp(lang, "/observatoire")} className="font-medium text-brand hover:underline">
          {observatory[lang].nav}
        </Link>
      </p>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", name: a.title, url: abs(lang, "/a-propos"), inLanguage: lang === "ar" ? "ar-TN" : "fr-TN", about: { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, description: a.description, areaServed: { "@type": "Country", name: "Tunisie" } } }} />
    </div>
  );
}
