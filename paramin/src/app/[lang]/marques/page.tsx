import type { Metadata } from "next";
import Link from "next/link";
import { brands } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import Breadcrumbs from "@/components/Breadcrumbs";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "ar" ? "كل ماركات البارافارماسي في تونس" : "Toutes les marques de parapharmacie en Tunisie",
    description: lang === "ar" ? "قارن أسعار كل ماركات البارافارماسي في تونس: La Roche-Posay، Avène، Bioderma، Vichy والمزيد." : "Comparez les prix de toutes les marques de parapharmacie en Tunisie : La Roche-Posay, Avène, Bioderma, Vichy, Uriage, SVR et bien d'autres.",
    alternates: alternates(lang, "/marques"),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const list = brands().filter((b) => b.count >= 2);
  const groups = new Map<string, typeof list>();
  for (const b of [...list].sort((a, b) => a.name.localeCompare(b.name, "fr"))) {
    const k = /^[a-z]/i.test(b.name) ? b.name[0].toUpperCase() : "#";
    groups.set(k, [...(groups.get(k) || []), b]);
  }
  const letters = [...groups.keys()];
  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.allBrands, path: "/marques" }]} />
      <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{t.allBrands}</h1>
      <nav className="mt-4 flex flex-wrap gap-1 border-b border-line pb-3" dir="ltr">
        {letters.map((l) => (
          <a key={l} href={`#l-${l}`} className="grid h-7 min-w-7 place-items-center rounded border border-line text-sm hover:border-brand hover:text-brand">
            {l}
          </a>
        ))}
      </nav>
      <div className="mt-6 space-y-8" dir="ltr">
        {[...groups.entries()].map(([k, bs]) => (
          <section key={k} id={`l-${k}`} className="scroll-mt-32">
            <h2 className="mb-2 border-b border-line pb-1 text-lg font-semibold">{k}</h2>
            <div className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-5">
              {bs.map((b) => (
                <Link key={b.slug} href={lp(lang, `/marque/${b.slug}`)} className="flex items-center justify-between gap-2 py-1 text-sm hover:text-brand hover:underline">
                  <span className="truncate">{b.name}</span>
                  <span className="text-xs text-ink-soft num">{b.count}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
