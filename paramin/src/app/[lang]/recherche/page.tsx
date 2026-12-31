import { headers } from "next/headers";
import { after } from "next/server";
import { search } from "@/lib/catalog";
import { isBot, rpc } from "@/lib/track";
import type { Metadata } from "next";
import Results, { type ListParams } from "@/components/Results";
import { getT } from "@/lib/i18n";
import { alternates, type Lang } from "@/lib/site";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<ListParams> }): Promise<Metadata> {
  const { lang } = await params;
  const { q } = await searchParams;
  const ar = lang === "ar";
  return {
    title: q ? (ar ? `سعر ${q} في تونس` : `Prix ${q} en Tunisie`) : getT(lang).t.search,
    robots: { index: false, follow: true },
    alternates: alternates(lang, "/recherche"),
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<ListParams> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const { t } = getT(lang);
  if (sp.q && !sp.page && !sp.brand && !sp.cat && !sp.shop && !isBot((await headers()).get("user-agent"))) {
    const q = sp.q;
    after(() => rpc("paramin_track_search", { p_q: q, p_results: search({ q, perPage: 1 }).total }).catch(() => {}));
  }
  const title = sp.q ? (lang === "ar" ? `نتائج البحث عن « ${sp.q} »` : `Résultats pour « ${sp.q} »`) : t.search;
  return <Results lang={lang} basePath="/recherche" params={sp} title={title} />;
}
