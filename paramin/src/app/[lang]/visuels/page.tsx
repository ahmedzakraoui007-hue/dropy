import type { Metadata } from "next";
import { Download } from "lucide-react";
import { fmt, stats } from "@/lib/catalog";
import { socialDrops } from "@/lib/history";
import { getT } from "@/lib/i18n";
import { SITE_URL, type Lang } from "@/lib/site";
import CopyText from "@/components/CopyText";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getT(lang).t.visualsTitle, robots: { index: false, follow: false } };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const lines = socialDrops(7)
    .map((d) => `• ${d.p.title} : ${fmt(d.before)} → ${fmt(d.now)} DT (−${Math.round(d.pct)} %)`)
    .join("\n");
  const site = lang === "ar" ? `${SITE_URL}/ar/baisses-de-prix` : `${SITE_URL}/baisses-de-prix`;
  const formats = [
    { key: "post", label: t.visualsPost, w: 1080, h: 1350 },
    { key: "story", label: t.visualsStory, w: 1080, h: 1920 },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-2xl font-bold md:text-3xl">{t.visualsTitle}</h1>
      <p className="mt-1 text-ink-soft">{t.visualsSub}</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {formats.map((f) => {
          const src = `/api/visuel?format=${f.key}`;
          return (
            <figure key={f.key} className="rounded-2xl border border-line p-3">
              <img src={src} alt={f.label} width={f.w} height={f.h} className="h-auto w-full rounded-xl" />
              <figcaption className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm font-medium">{f.label}</span>
                <a href={src} download={`paramini-${f.key}.png`} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-deep">
                  <Download className="h-4 w-4" /> {t.visualsDownload}
                </a>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <h2 className="mt-8 text-lg font-semibold">{t.visualsCaption}</h2>
      <div className="mt-2">
        <CopyText text={t.visualsCaptionText(lines, site, stats().shops)} label={t.visualsCopy} done={t.visualsCopied} />
      </div>
    </div>
  );
}
