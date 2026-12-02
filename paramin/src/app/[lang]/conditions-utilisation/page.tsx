import LegalPage, { legalMetadata } from "@/components/LegalPage";
import type { Lang } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }) {
  return legalMetadata((await params).lang, "conditions");
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  return <LegalPage lang={(await params).lang} doc="conditions" />;
}
