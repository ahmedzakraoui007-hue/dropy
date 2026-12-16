"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/site";

type Line = { id: string; name: string; quantity: number };

export default function GuidedBasket({
  lang,
  shop,
  name,
  lines,
}: {
  lang: Lang;
  shop: string;
  name: string;
  lines: Line[];
}) {
  const ar = lang === "ar";
  const t = (fr: string, arabic: string) => (ar ? arabic : fr);
  const key = "pm-guided-" + shop;
  const signature = lines
    .map((l) => l.id + ":" + l.quantity)
    .sort()
    .join("|");
  const [ready, setReady] = useState("");
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    setDone([]);
    try {
      const data = JSON.parse(sessionStorage.getItem(key) || "null");
      if (data?.signature === signature && Array.isArray(data.done))
        setDone(
          signature
            .split("|")
            .map((l) => l.split(":")[0])
            .filter((id) => data.done.includes(id)),
        );
    } catch {}
    setReady(signature);
  }, [key, signature]);
  const next = lines.find((l) => !done.includes(l.id));
  function save(ids: string[]) {
    setDone(ids);
    try {
      sessionStorage.setItem(key, JSON.stringify({ signature, done: ids }));
    } catch {}
  }
  return (
    <div className="my-3 rounded-2xl border border-line bg-paper p-3">
      <div className="flex items-center justify-between gap-2 font-semibold">
        <span>
          {t("Panier guidé " + name, "سلّة " + name + " خطوة بخطوة")}
        </span>
        <span role="status" dir="ltr" className="shrink-0 text-sm text-brand">
          {done.length} / {lines.length}
        </span>
      </div>
      <p className="mt-2 text-sm text-ink-soft">
        {next
          ? t(
              "Ouvrez chaque fiche, ajoutez la quantité indiquée chez " + name + " puis revenez cocher l’article ici.",
              "افتح كل منتج وزيد الكمية في " + name + "، وبعد ارجع وعلّم عليه هنا.",
            )
          : t(
              "Liste cochée. Vérifiez votre panier sur " + name + " avant de commander.",
              "كمّلت القائمة. تثبّت من السلّة على " + name + " قبل الطلب.",
            )}
      </p>
      {lines.map((l) => (
        <div key={l.id} className="mt-3 border-t border-line pt-2">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              disabled={ready !== signature}
              className="size-5 shrink-0 accent-brand"
              checked={done.includes(l.id)}
              onChange={(e) =>
                save(
                  e.target.checked
                    ? [...done, l.id]
                    : done.filter((id) => id !== l.id),
                )
              }
            />
            <bdi
              className={
                done.includes(l.id)
                  ? "text-ink-soft line-through"
                  : "font-medium"
              }
            >
              {l.name}
            </bdi>
          </label>
          <a
            href={"/go/" + l.id + "/" + shop}
            target="_blank"
            rel="nofollow sponsored noopener"
            className={
              "flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold " +
              (next?.id === l.id
                ? "bg-brand text-white"
                : "bg-brand-tint text-brand-deep")
            }
          >
            {t("Ouvrir chez " + name, "افتح في " + name)}{" "}
            <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </div>
      ))}
      {done.length > 0 && (
        <button
          type="button"
          onClick={() => save([])}
          className="mt-2 min-h-11 text-sm text-brand underline"
        >
          {t("Tout décocher", "ألغِ العلامات")}
        </button>
      )}
    </div>
  );
}
