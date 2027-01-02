import type { Metadata } from "next";
import GuideListing, { guideMetadata } from "@/components/GuideListing";
import { GUIDES } from "@/content/guides";
import { LANGS, type Lang } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => GUIDES.map((g) => ({ lang, slug: g.slug })));

type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  return guideMetadata(lang, slug);
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  return <GuideListing lang={lang} slug={slug} />;
}
