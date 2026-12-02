import type { Metadata } from "next";
import Link from "next/link";
import { getPT } from "@/lib/i18n-partner";
import { lp, type Lang } from "@/lib/site";
import { supabaseConfigured } from "@/lib/supabase";
import { LogoMark } from "@/components/Logo";
import { sendLink } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Espace parapharmacie", robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<Record<string, string>> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <LogoMark className="h-9 w-9" />
      <h1 className="mt-4 text-2xl font-semibold">{pt.loginTitle}</h1>
      <p className="mt-1 text-ink-soft">{pt.loginSub}</p>
      {!supabaseConfigured() ? (
        <p className="mt-6 rounded-md border border-line bg-mist p-4 text-sm">{pt.notConfigured}</p>
      ) : sp.sent ? (
        <p className="mt-6 rounded-md border border-brand bg-brand-tint p-4 text-sm">{pt.linkSent}</p>
      ) : (
        <form action={sendLink} className="mt-6 space-y-3">
          <input type="hidden" name="lang" value={lang} />
          <label className="block text-sm font-medium" htmlFor="email">
            {pt.email}
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" dir="ltr" className="w-full rounded-md border border-line px-3 py-2.5 outline-none focus:border-brand" />
          {sp.e ? <p className="text-sm text-alert">{pt.loginError}</p> : null}
          {sp.expired ? <p className="text-sm text-alert">{pt.callbackError}</p> : null}
          <button className="w-full rounded-md bg-brand py-2.5 font-medium text-paper hover:bg-brand-deep">{pt.sendLink}</button>
        </form>
      )}
      <p className="mt-8 text-sm">
        <Link href={lp(lang, "/ajouter-ma-para")} className="text-brand hover:underline">
          {pt.becomePartner}
        </Link>
      </p>
    </div>
  );
}
