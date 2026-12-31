import type { Metadata } from "next";
import { ScanBarcode, ShieldCheck } from "lucide-react";
import { getT } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import Breadcrumbs from "@/components/Breadcrumbs";
import Scanner from "@/components/Scanner";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const { t } = getT(lang);
  return { title: t.scanTitle, description: t.scanMeta, alternates: alternates(lang, "/scanner") };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  return (
    <div className="mx-auto max-w-xl px-4 py-5">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.scanNav }]} />
      <div className="mt-2 flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-tint text-brand">
          <ScanBarcode className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{t.scanTitle}</h1>
          <p className="text-sm text-ink-soft">{t.scanSub}</p>
        </div>
      </div>
      <Scanner
        productBase={lp(lang, "/produit/")}
        searchBase={lp(lang, "/recherche")}
        labels={{
          start: t.scanStart,
          stop: t.scanStop,
          hint: t.scanHint,
          looking: t.scanLooking,
          notFound: t.scanNotFound("{code}"),
          searchInstead: t.scanSearchInstead,
          noCamera: t.scanNoCamera,
          manual: t.scanManual,
          placeholder: t.scanManualPlaceholder,
          go: t.scanGo,
        }}
      />
      <p className="mt-6 flex items-start gap-2 text-sm text-ink-soft">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
        {t.scanPrivacy}
      </p>
      <p className="mt-2 text-sm text-ink-soft">{t.scanInstall}</p>
    </div>
  );
}
