import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { abs, lp, type Lang } from "@/lib/site";
import JsonLd from "./JsonLd";

export default function Breadcrumbs({ lang, items, prefetch }: { lang: Lang; items: { name: string; path?: string }[]; prefetch?: boolean }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-[13px] text-ink-soft">
        {items.map((it, i) => (
          <span key={i} className="inline-flex items-center gap-1">
            {i > 0 ? <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden /> : null}
            {it.path && i < items.length - 1 ? (
              <Link href={lp(lang, it.path)} prefetch={prefetch} className="hover:text-brand hover:underline">
                {it.name}
              </Link>
            ) : (
              <span className="line-clamp-1">{it.name}</span>
            )}
          </span>
        ))}
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, ...(it.path ? { item: abs(lang, it.path) } : {}) })),
        }}
      />
    </>
  );
}
