import ComparisonPage from "@/components/ComparisonPage";
import type { Lang } from "@/lib/site";

export const revalidate = 3600;
export const metadata = { robots: { index: false, follow: true } };

export default async function Page({params}:{params:Promise<{lang:Lang}>}) {
  return <ComparisonPage lang={(await params).lang}/>;
}
