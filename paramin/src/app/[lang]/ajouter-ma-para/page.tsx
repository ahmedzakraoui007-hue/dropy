import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { getT } from "@/lib/i18n";
import { alternates, WHATSAPP, type Lang } from "@/lib/site";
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
  const steps = [
    [t.add1, t.add1d],
    [t.add2, t.add2d],
    [t.add3, t.add3d],
  ] as const;
  return (
    <div className="mx-auto max-w-4xl px-4 py-5">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.addPara, path: "/ajouter-ma-para" }]} />
      <h1 className="text-2xl font-semibold md:text-[28px]">{t.addTitle}</h1>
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
      <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.addMsg)}`} target="_blank" rel="noopener" className="mt-8 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-medium text-paper hover:bg-brand-deep">
        <MessageCircle className="h-5 w-5" />
        {t.addBtn}
      </a>
      <p className="mt-5 max-w-2xl text-sm text-ink-soft">{t.alreadyListed}</p>
    </div>
  );
}
