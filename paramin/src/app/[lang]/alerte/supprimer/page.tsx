import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { lp } from "@/lib/site";
import { getT } from "@/lib/i18n";
import { removeAlert } from "@/lib/alert-actions";
import type { Lang } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Unsubscribe({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ t?: string; result?: string }> }) {
  const { lang } = await params;
  const { t: token, result } = await searchParams;
  const { t } = getT(lang);
  async function confirm() {
    "use server";
    const status = token ? await removeAlert(token) : "not_found";
    redirect(lp(lang, "/alerte/supprimer") + "?result=" + (status === "ok" ? "ok" : "error"));
  }
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="text-xl font-semibold">{t.unsubTitle}</h1>
      {token ? (
        <form action={confirm}>
          <button className="mt-4 rounded-xl bg-brand px-4 py-3 text-paper">{t.confirmUnsubscribe}</button>
        </form>
      ) : <p className="mt-3 text-ink-soft">{result === "ok" ? t.unsubOk : t.unsubErr}</p>}
    </div>
  );
}
