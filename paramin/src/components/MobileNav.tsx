"use client";
import {
  House,
  ScanBarcode,
  Bookmark,
  ShoppingBasket,
  Scale,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lp, type Lang } from "@/lib/site";
import { useEffect, useState } from "react";
import { readFavs } from "@/lib/fav-client";

export default function MobileNav({ lang }: { lang: Lang }) {
  const path = (usePathname() || "/").replace(/^\/(ar|fr)(?=\/|$)/, "") || "/";
  const [count, setCount] = useState(0);
  useEffect(() => {
    const sync = () => setCount(readFavs().length);
    sync();
    window.addEventListener("pm-fav", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("pm-fav", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  if (
    !/^\/(?:$|categorie\/|marque\/|recherche$|suivi$|baisses-de-prix$)/.test(
      path,
    )
  )
    return null;
  const ar = lang === "ar";
  return (
    <div className="h-[calc(74px+env(safe-area-inset-bottom))] md:hidden">
      <nav
        aria-label={ar ? "روابط سريعة" : "Accès rapide"}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-paper px-1 pt-1 pb-[max(6px,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(10,52,38,0.06)]"
      >
        {(
          [
            ["/", House, ar ? "الرئيسية" : "Accueil"],
            ["/comparer", Scale, ar ? "قارن" : "Comparer"],
            ["/scanner", ScanBarcode, ar ? "سكان" : "Scanner"],
            ["/suivi", Bookmark, ar ? "متابعة" : "Suivi"],
            ["/favoris", ShoppingBasket, ar ? "سلّتي" : "Panier"],
          ] as const
        ).map(([href, Icon, name]) => (
          <Link
            key={href}
            prefetch={false}
            aria-current={path === href ? "page" : undefined}
            href={lp(lang, href)}
            className="relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium text-ink-soft aria-[current=page]:bg-brand-tint aria-[current=page]:text-brand-deep"
          >
            <Icon className="size-5" aria-hidden />
            {name}
            {href === "/favoris" && count > 0 && (
              <span className="absolute end-2 top-0 rounded-full bg-brand px-1.5 text-white">
                {count}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}
