"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { lp, type Lang } from "@/lib/site";
import { basketDrop } from "@/lib/basket-return";
import { serializeFavs } from "@/lib/fav";
import { readFavs } from "@/lib/fav-client";

export default function BasketReturn({
  lang,
  floating = false,
}: {
  lang: Lang;
  floating?: boolean;
}) {
  const [count, setCount] = useState(0);
  const [drop, setDrop] =
    useState<Awaited<ReturnType<typeof basketDrop>>>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let version = 0;
    function refresh() {
      const token = ++version;
      clearTimeout(timer);
      setDrop(null);
      const items = readFavs();
      setCount(items.length);
      if (items.some((i) => i.price))
        timer = setTimeout(() => {
          basketDrop(serializeFavs(items))
            .then((result) => {
              if (token === version) setDrop(result);
            })
            .catch(() => {});
        }, 350);
    }
    refresh();
    window.addEventListener("pm-fav", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      version++;
      clearTimeout(timer);
      window.removeEventListener("pm-fav", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  if (!count) return null;
  const ar = lang === "ar";
  return (
    <Link
      prefetch={false}
      href={lp(lang, "/favoris")}
      className={
        "flex items-center gap-3 rounded-2xl border border-brand/30 p-4 " +
        (floating
          ? "fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md bg-brand-deep text-white shadow-xl"
          : "my-3 bg-brand-tint text-brand-deep")
      }
    >
      <ShoppingBag className="size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 text-sm">
        <strong>
          {floating
            ? ar
              ? "شوف السلّة"
              : "Voir mon panier"
            : ar
              ? "ارجع لسلّتك"
              : "Reprendre mon panier"}{" "}
          ({count})
        </strong>
        {drop && (
          <div role="status" className="mt-1 truncate">
            {ar ? "نقص السعر بـ" : "Baisse de"}{" "}
            <bdi>
              {(drop.diff / 1000).toFixed(3)} {ar ? "د.ت" : "DT"}
            </bdi>{" "}
            · <bdi>{drop.title}</bdi>
          </div>
        )}
      </div>
      <ArrowRight aria-hidden className="size-5 shrink-0 rtl:rotate-180" />
    </Link>
  );
}
