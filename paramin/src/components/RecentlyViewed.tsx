"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { lp, type Lang } from "@/lib/site";

type Viewed = { slug: string; title: string };
const key = "pm-viewed";
function read(): Viewed[] {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    return data
      .filter(
        (p: Viewed) =>
          typeof p?.title === "string" && /^[a-z0-9-]+$/.test(p.slug),
      )
      .slice(0, 5);
  } catch {
    return [];
  }
}

export function Remember({ slug, title }: Viewed) {
  useEffect(() => {
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify(
          [{ slug, title }, ...read().filter((p) => p.slug !== slug)].slice(
            0,
            5,
          ),
        ),
      );
    } catch {}
  }, [slug, title]);
  return null;
}

export function RecentlyViewed({ lang }: { lang: Lang }) {
  const [items, setItems] = useState<Viewed[]>([]);
  useEffect(() => setItems(read()), []);
  if (!items.length) return null;
  return (
    <section className="mt-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          {lang === "ar" ? "شفتهم مؤخرا" : "Consultés récemment"}
        </h2>
        <button
          className="min-h-11 text-sm text-ink-soft underline"
          onClick={() => {
            setItems([]);
            try {
              sessionStorage.removeItem(key);
            } catch {}
          }}
        >
          {lang === "ar" ? "امسح" : "Effacer"}
        </button>
      </div>
      <div className="flex gap-2 overflow-auto pb-2">
        {items.map((p) => (
          <Link
            key={p.slug}
            prefetch={false}
            href={lp(lang, "/produit/" + p.slug)}
            dir="auto"
            className="w-56 shrink-0 rounded-xl border border-line p-3 text-sm hover:border-brand"
          >
            {p.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
