import type { Metadata } from "next";
import GuideListing, { guideMetadata } from "@/components/GuideListing";
import type { ListParams } from "@/components/Results";
import type { Lang } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<ListParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  return guideMetadata(lang, slug, await searchParams);
}

export default async function Page({ params, searchParams }: Props) {
  const { lang, slug } = await params;
  return <GuideListing lang={lang} slug={slug} params={await searchParams} />;
}
