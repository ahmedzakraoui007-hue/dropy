import type { Metadata } from "next";
import { getT } from "@/lib/i18n";
import { removeAlert } from "@/lib/alert-actions";
import type { Lang } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Unsubscribe({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ t?: string }> }) {
  const { lang } = await params;
  const { t: token } = await searchParams;
  const { t } = getT(lang);
  const r = token ? await removeAlert(token) : "not_found";
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="text-xl font-semibold">{t.unsubTitle}</h1>
      <p className="mt-3 text-ink-soft">{r === "ok" ? t.unsubOk : t.unsubErr}</p>
    </div>
  );
}
