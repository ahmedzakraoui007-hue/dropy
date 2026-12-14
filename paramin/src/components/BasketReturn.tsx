"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { lp, type Lang } from "@/lib/site";
import { basketDrop } from "@/lib/basket-return";
import { serializeFavs } from "@/lib/fav";
import { readFavs } from "@/lib/fav-client";

export default function BasketReturn({ lang }: { lang: Lang }) {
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
      className="my-3 flex items-center gap-3 rounded-2xl border border-brand/30 bg-brand-tint p-4 text-brand-deep"
    >
      <ShoppingBag className="size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 text-sm">
        <strong>
          {ar ? "ارجع لسلّتك" : "Reprendre mon panier"} ({count})
        </strong>
        {drop && (
          <div role="status" className="mt-1">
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
