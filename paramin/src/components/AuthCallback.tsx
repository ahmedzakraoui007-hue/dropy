"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { exchangeCode } from "@/app/[lang]/espace-para/actions";

export default function AuthCallback({ lang, waiting, failed, retry }: { lang: "fr" | "ar"; waiting: string; failed: string; retry: string }) {
  const [error, setError] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const query = new URLSearchParams(window.location.search);
    const code = query.get("code");
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (code) {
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
