"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { exchangeCode, startSession } from "@/app/[lang]/espace-para/actions";

export default function AuthCallback({ lang, waiting, failed, retry }: { lang: "fr" | "ar"; waiting: string; failed: string; retry: string }) {
  const [error, setError] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const access = hash.get("access_token");
    const refresh = hash.get("refresh_token");
    const code = query.get("code");
    if (access && refresh) {
      window.history.replaceState(null, "", window.location.pathname);
      startSession(lang, access, refresh);
    } else if (code) {
      exchangeCode(lang, code);
    } else {
      setError(true);
    }
  }, [lang]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      {error ? (
        <>
          <p className="text-alert">{failed}</p>
          <Link href={lang === "ar" ? "/ar/espace-para/connexion" : "/espace-para/connexion"} className="mt-4 inline-block text-brand hover:underline">
            {retry}
          </Link>
        </>
      ) : (
        <p className="text-ink-soft">{waiting}</p>
      )}
    </div>
  );
}
