"use client";

import { journey } from "@/lib/journey";
import { track } from "@vercel/analytics";
import { useEffect, useState } from "react";
import { prepareBasket } from "@/lib/prepare-basket";
import { getT } from "@/lib/i18n";

export default function BuyBasket({
  shop,
  name,
  ids,
  lang,
}: {
  shop: string;
  name: string;
  ids: string[];
  lang: "fr" | "ar";
}) {
  const { t } = getT(lang);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  async function buy(event: React.MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    setBusy(true);
    setFailed(false);
    try {
      const url = await prepareBasket(shop, ids);
      if (url) {
        button.dispatchEvent(
          new CustomEvent("pm-basket-outbound", {
            detail: shop,
            bubbles: true,
          }),
        );
        window.location.assign(url);
        return;
      }
    } catch {}
    setBusy(false);
    setFailed(true);
    journey("failed", undefined, shop);
    track("Basket transfer unavailable", { shop });
  }
  return (
    <div className="my-3">
      <button
        type="button"
        aria-busy={busy}
        disabled={busy}
        onClick={buy}
        className="min-h-11 rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60"
      >
        {busy
          ? t.prepareBasket
          : failed
            ? (lang === "ar" ? "عاود المحاولة" : "Réessayer avec") + " " + name
            : t.buyBasket + " " + name}
      </button>
      <p className="mt-1 text-xs text-ink-soft">{t.transferNotice}</p>
      {failed && (
        <p role="alert" className="mt-2 text-sm">
          {t.transferFailed}
        </p>
      )}
    </div>
  );
}
