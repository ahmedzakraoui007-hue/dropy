"use client";

import { useEffect, useRef, useState } from "react";
import { previewList } from "@/lib/preview-list";
import { FAV_MAX, MAX_QUANTITY } from "@/lib/fav";
import { readFavs, writeFavs } from "@/lib/fav-client";
import { journey } from "@/lib/journey";

export default function ImportList({ lang }: { lang: "ar" | "fr" }) {
  const t = (fr: string, ar: string) => (lang === "ar" ? ar : fr);
  const box = useRef<HTMLDetailsElement>(null);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Awaited<ReturnType<typeof previewList>>>([]);
  const [selection, setSelection] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function preview(input: string, shared = false) {
    setBusy(true);
    setSelection([]);
    setMessage("");
    setRows([]);
    try {
      const results = await previewList(input, shared);
      setRows(results);
      setSelection(
        results.map((r) => (shared ? (r.choices[0]?.id ?? "") : "")),
      );
      if (!results.length)
        setMessage(t("Liste vide ou invalide.", "القائمة فارغة أو غير صالحة."));
    } catch {
      setMessage(t("Réessayez dans un instant.", "عاود بعد شوية."));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    function load() {
      if (!location.hash.startsWith("#liste=")) return;
      if (box.current) box.current.open = true;
      void preview(location.hash.slice(7), true);
    }
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  function add() {
    const items = readFavs();
    for (const [index, row] of rows.entries()) {
      const choice = row.choices.find((c) => c.id === selection[index]);
      if (!choice) continue;
      const old = items.find((item) => item.id === choice.id);
      if (old) old.quantity = (old.quantity ?? 1) + row.quantity;
      else
        items.push({
          id: choice.id,
          price: choice.price,
          quantity: row.quantity,
        });
    }
    if (
      items.length > FAV_MAX ||
      items.some((item) => (item.quantity ?? 1) > MAX_QUANTITY)
    ) {
      setMessage(
        t(
          "Limite de 60 références et 99 unités par référence.",
          "الحدّ 60 منتج و99 وحدة للمنتج.",
        ),
      );
      return;
    }
    writeFavs(items);
    journey("add");
    setRows([]);
    setText("");
    setSelection([]);
    setMessage(t("Sélection ajoutée au panier.", "تمّت الإضافة للسلّة."));
    if (location.hash.startsWith("#liste="))
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
  }
  return (
    <details
      ref={box}
      className="mt-3 rounded-xl border border-line bg-paper px-4"
    >
      <summary className="cursor-pointer py-3 font-medium text-brand-deep">
        {t("Importer une liste", "إضافة قائمة")}
      </summary>
      <div className="space-y-3 pb-4">
        <label className="block text-sm">
          {t(
            "Un produit ou code-barres par ligne, 10 maximum",
            "منتج أو باركود في كل سطر، حتى 10",
          )}
          <textarea
            disabled={busy}
            value={text}
            maxLength={2400}
            onChange={(e) => {
              setRows([]);
              setSelection([]);
              setText(e.target.value);
            }}
            className="mt-1 w-full rounded-xl border border-line p-3"
            placeholder={"SVR Sebiaclear 150 ml\nCicalfate 40 ml"}
          />
        </label>
        <button
          disabled={busy || !text.trim() || text.trim().split(/\n/).length > 10}
          onClick={() => preview(text)}
          className="rounded-xl bg-brand-tint px-4 py-3 text-brand-deep disabled:opacity-50"
        >
          {t("Rechercher les produits", "البحث عن المنتجات")}
        </button>
        {busy && <p role="status">{t("Recherche…", "نلوّج…")}</p>}
        {rows.map((r, i) => (
          <label key={i} className="block break-words text-sm">
            {r.quantity} ×{" "}
            {r.choices.length === 1 ? r.choices[0].title : r.term}
            <select
              className="mt-1 block w-full rounded-lg border border-line p-3"
              value={selection[i]}
              onChange={(e) =>
                setSelection(
                  selection.map((v, j) => (i === j ? e.target.value : v)),
                )
              }
            >
              <option value="">
                {r.choices.length
                  ? t("Ignorer cette ligne", "تجاوز")
                  : t("Produit introuvable", "المنتج غير موجود")}
              </option>
              {r.choices.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} · {c.price?.toFixed(3) ?? "—"} DT
                </option>
              ))}
            </select>
          </label>
        ))}
        {selection.some(Boolean) && (
          <button
            onClick={add}
            className="rounded-xl bg-brand px-5 py-3 text-paper"
          >
            {t("Ajouter la sélection", "زيد للسلّة")} (
            {selection.filter(Boolean).length})
          </button>
        )}
        {message && <p role="status">{message}</p>}
      </div>
    </details>
  );
}
