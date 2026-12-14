import { notFound } from "next/navigation";
import ComparisonPage from "@/components/ComparisonPage";
import { campaigns } from "@/lib/campaign";
import { getT } from "@/lib/i18n";
import { alternates, type Lang } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;
export function generateStaticParams() {
  return campaigns.map((category) => ({ category }));
}
type Props = { params: Promise<{ lang: Lang; category: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang, category } = await params;
  const name = getT(lang).t.catNames[category];
  return {
    title:
      name + (lang === "ar" ? " · مقارنة الأسعار" : " · Comparer les prix"),
    alternates: alternates(lang, "/categorie/" + category),
    robots: { index: false, follow: true },
  };
}
export default async function Page({ params }: Props) {
  const { lang, category } = await params;
  if (!campaigns.some((c) => c === category)) notFound();
  return <ComparisonPage lang={lang} category={category} />;
}
