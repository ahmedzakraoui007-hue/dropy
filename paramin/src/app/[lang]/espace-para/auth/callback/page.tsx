import type { Metadata } from "next";
import AuthCallback from "@/components/AuthCallback";
import { getPT } from "@/lib/i18n-partner";
import type { Lang } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Connexion", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const pt = getPT(lang);
  return <AuthCallback lang={lang} waiting={pt.signingIn} failed={pt.callbackError} retry={pt.sendLink} />;
}
