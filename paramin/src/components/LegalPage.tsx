import { legal, type LegalKey } from "@/content/legal";
import { getT } from "@/lib/i18n";
import { alternates, type Lang } from "@/lib/site";
import Breadcrumbs from "./Breadcrumbs";

export const LEGAL_PATHS: Record<LegalKey, string> = { mentions: "/mentions-legales", conditions: "/conditions-utilisation", confidentialite: "/confidentialite" };

export function legalMetadata(lang: Lang, key: LegalKey) {
  const d = legal[lang][key];
  return { title: d.title, description: d.description, alternates: alternates(lang, LEGAL_PATHS[key]) };
}

export default function LegalPage({ lang, doc }: { lang: Lang; doc: LegalKey }) {
  const { t } = getT(lang);
  const d = legal[lang][doc];
  return (
    <div className="mx-auto max-w-3xl px-4 py-5">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: d.title, path: LEGAL_PATHS[doc] }]} />
      <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{d.title}</h1>
      <p className="mt-1 text-sm text-ink-soft">{d.updated}</p>
      <div className="mt-6 space-y-7">
        {d.sections.map((s) => (
          <section key={s.h}>
            <h2 className="border-b border-line pb-1.5 text-lg font-semibold">{s.h}</h2>
            {s.p.map((x) => (
              <p key={x} className="mt-2.5 leading-relaxed text-ink-soft">
                {x}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
