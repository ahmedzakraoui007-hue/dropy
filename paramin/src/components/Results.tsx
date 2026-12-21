import { searchIntent } from "@/lib/intent";
import BudgetPicks from "./BudgetPicks";
import Collapsible from "./Collapsible";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { getShop, search, type SortKey } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductCard from "./ProductCard";
import JsonLd from "./JsonLd";
import { abs } from "@/lib/site";

export type ListParams = { q?: string; sort?: string; page?: string; compare?: string; stock?: string; brand?: string; cat?: string; shop?: string; min?: string; max?: string };

const SORTS: SortKey[] = ["pertinence", "prix-asc", "prix-desc", "economie"];
const num = (v?: string) => (v && !Number.isNaN(Number(v)) && v.trim() !== "" ? Number(v) : undefined);

export default function Results({
  lang,
  basePath,
  params,
  fixed = {},
  title,
  intro,
  children,
  between,
  excluded,
  schema = false,
}: {
  lang: Lang;
  basePath: string;
  params: ListParams;
  fixed?: { category?: string; brand?: string; shop?: string };
  title: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  between?: React.ReactNode;
  excluded?: string[];
  schema?: boolean;
}) {
  const { t } = getT(lang);
  const intent=searchIntent(typeof params.q==="string"?params.q:"");
  if(intent.max!=null || intent.ascending) params={...params,q:intent.q,stock:"1",sort:params.sort||(intent.ascending?"prix-asc":undefined),max:intent.max==null?params.max:String(Math.min(intent.max,num(params.max)??Infinity))};
  const sort = (SORTS.includes(params.sort as SortKey) ? params.sort : "pertinence") as SortKey;
  const category = fixed.category || params.cat || undefined;
  const brand = fixed.brand || params.brand || undefined;
  const shop = fixed.shop || params.shop || undefined;
  const r = search({
    q: params.q,
    category,
    brand,
    shop,
    min: num(params.min),
    max: num(params.max),
    inStock: params.stock === "1",
    onlyCompared: params.compare === "1",
    sort,
    page: Number(params.page) || 1,
    excluded: excluded ? new Set(excluded) : undefined,
    facets: true,
  });

  const base = lp(lang, basePath);
  const href = (over: Partial<ListParams>) => {
    const sp = new URLSearchParams();
    const merged: Record<string, string | undefined> = { ...params, page: undefined, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `${base}?${s}` : base;
  };
  const sortLabel: Record<SortKey, string> = { pertinence: t.sortRelevance, "prix-asc": t.sortPriceAsc, "prix-desc": t.sortPriceDesc, economie: t.sortSavings };
  const active: { label: string; clear: Partial<ListParams> }[] = [];
  if (params.cat && !fixed.category) active.push({ label: t.catNames[params.cat] || params.cat, clear: { cat: undefined } });
  if (params.brand && !fixed.brand) active.push({ label: r.facets.brands.find((b) => b.slug === params.brand)?.name || params.brand, clear: { brand: undefined } });
  if (params.shop && !fixed.shop) active.push({ label: getShop(params.shop)?.name || params.shop, clear: { shop: undefined } });
  const cur = lang === "ar" ? "د.ت" : "DT";
  if(intent.max!=null && !params.min && Number(params.max)===intent.max) active.push({label:(lang==="ar"?"حتى ":"Jusqu’à ")+intent.max.toFixed(3).replace(".",",")+" "+cur,clear:{max:undefined}});
  else if (params.min || params.max) active.push({ label: `${params.min || 0} – ${params.max || "∞"} ${cur}`, clear: { min: undefined, max: undefined } });
  if (params.stock === "1") active.push({ label: t.inStockOnly, clear: { stock: undefined } });
  if (params.compare === "1") active.push({ label: t.onlyCompared, clear: { compare: undefined } });

  const facetLink = (on: boolean, to: string, label: React.ReactNode, count: number, key: string) => (
    <li key={key}>
      <Link href={to} prefetch={false} scroll={false} className="flex items-center gap-2 py-1 text-sm hover:text-brand">
        <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-sm border text-[10px] leading-none ${on ? "border-brand bg-brand text-paper" : "border-ink-soft/50"}`}>{on ? "✓" : ""}</span>
        <span className={`truncate ${on ? "font-medium" : ""}`}>{label}</span>
        <span className="ms-auto text-xs text-ink-soft num">{count.toLocaleString("fr-FR")}</span>
      </Link>
    </li>
  );

  const sidebar = (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href={href({ stock: params.stock === "1" ? undefined : "1" })} prefetch={false} scroll={false} className="flex items-center gap-2 text-sm hover:text-brand">
          <span className={`grid h-4 w-4 place-items-center rounded-sm border text-[10px] ${params.stock === "1" ? "border-brand bg-brand text-paper" : "border-ink-soft/50"}`}>{params.stock === "1" ? "✓" : ""}</span>
          {t.inStockOnly}
        </Link>
        <Link href={href({ compare: params.compare === "1" ? undefined : "1" })} prefetch={false} scroll={false} className="flex items-center gap-2 text-sm hover:text-brand">
          <span className={`grid h-4 w-4 place-items-center rounded-sm border text-[10px] ${params.compare === "1" ? "border-brand bg-brand text-paper" : "border-ink-soft/50"}`}>{params.compare === "1" ? "✓" : ""}</span>
          {t.onlyCompared}
        </Link>
      </div>

      {!fixed.category && r.facets.categories.length ? (
        <div>
          <p className="mb-1.5 border-b border-line pb-1.5 text-sm font-semibold">{t.category}</p>
          <ul>{r.facets.categories.map(([id, n]) => facetLink(category === id, href({ cat: category === id ? undefined : id }), t.catNames[id] || id, n, id))}</ul>
        </div>
      ) : null}

      {!fixed.brand && r.facets.brands.length ? (
        <div>
          <p className="mb-1.5 border-b border-line pb-1.5 text-sm font-semibold">{t.brand}</p>
          <ul>{r.facets.brands.slice(0, 12).map((b) => facetLink(brand === b.slug, href({ brand: brand === b.slug ? undefined : b.slug }), <span dir="ltr">{b.name}</span>, b.count, b.slug))}</ul>
          {r.facets.brands.length > 12 ? (
            <details className="group">
              <summary className="mt-1 cursor-pointer list-none text-sm text-brand hover:underline group-open:hidden">{t.showMore}</summary>
              <ul className="max-h-72 overflow-auto">{r.facets.brands.slice(12, 120).map((b) => facetLink(brand === b.slug, href({ brand: brand === b.slug ? undefined : b.slug }), <span dir="ltr">{b.name}</span>, b.count, b.slug))}</ul>
            </details>
          ) : null}
        </div>
      ) : null}

      {!fixed.shop && r.facets.shops.length ? (
        <div>
          <p className="mb-1.5 border-b border-line pb-1.5 text-sm font-semibold">{t.shop}</p>
          <ul>{r.facets.shops.map(([id, n]) => facetLink(shop === id, href({ shop: shop === id ? undefined : id }), getShop(id)?.name || id, n, id))}</ul>
        </div>
      ) : null}

      <form action={base} className="space-y-2">
        <p className="border-b border-line pb-1.5 text-sm font-semibold">{t.price}</p>
        {Object.entries(params)
          .filter(([k, v]) => v && !["min", "max", "page"].includes(k))
          .map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
        <div className="flex items-center gap-2">
          <input name="min" inputMode="decimal" defaultValue={params.min} placeholder={t.min} aria-label={t.min} className="w-full rounded border border-line px-2 py-1.5 text-sm outline-none focus:border-brand" />
          <span className="text-ink-soft">–</span>
          <input name="max" inputMode="decimal" defaultValue={params.max} placeholder={t.max} aria-label={t.max} className="w-full rounded border border-line px-2 py-1.5 text-sm outline-none focus:border-brand" />
        </div>
        <button className="w-full rounded bg-brand py-1.5 text-sm font-medium text-paper hover:bg-brand-deep">{t.apply}</button>
      </form>
    </div>
  );

  const pageLinks: (number | "…")[] = [];
  for (let i = 1; i <= r.pages; i++) {
    if (i === 1 || i === r.pages || Math.abs(i - r.page) <= 1) pageLinks.push(i);
    else if (pageLinks[pageLinks.length - 1] !== "…") pageLinks.push("…");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {children}
      <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold leading-tight md:text-[28px]">{title}</h1>
          <p className="mt-0.5 text-sm text-ink-soft num">{t.results(r.total)}{fixed.brand && !params.stock && (lang==="ar"?" في الكتالوج":" au catalogue")}{r.page>1 && (lang==="ar"?" · صفحة ":" · Page ")+r.page}</p>
        </div>
        <div className="flex max-w-full items-center gap-4 overflow-x-auto whitespace-nowrap py-1 text-sm scrollbar-none">
          <span className="text-ink-soft">{t.sortBy}</span>
          {SORTS.map((k) => (
            <Link key={k} href={href({ sort: k === "pertinence" ? undefined : k })} prefetch={false} scroll={false} className={`border-b-2 py-1 ${sort === k ? "border-brand font-medium text-brand" : "border-transparent hover:text-brand"}`}>
              {sortLabel[k]}
            </Link>
          ))}
        </div>
      </div>
      {basePath==="/recherche" && num(params.max)!=null && r.items.length>0 && <BudgetPicks items={r.items} lang={lang} limit={num(params.max)!} shop={shop}/>}
      {(fixed.category || fixed.brand || fixed.shop || (basePath==="/recherche" && params.q)) && !params.min && !params.max && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{lang === "ar" ? "الحد الأقصى" : "Prix max."}</span>
          {[30, 50, 80].map(limit => (
            <Link key={limit} prefetch={false} scroll={false}
              href={href({max: String(limit), stock: "1"})}
              className="inline-flex min-h-11 items-center rounded-xl bg-brand-tint px-3 font-semibold text-brand-deep hover:bg-brand hover:text-paper">
              {limit} {cur}
            </Link>
          ))}
        </div>
      )}
      {intro && r.page===1 && !active.length ? (
        <div className="mt-3 max-w-4xl text-sm leading-relaxed text-ink-soft">
          <Collapsible more={t.readMore} less={t.readLess}>
            {intro}
          </Collapsible>
        </div>
      ) : null}
      {between && r.page===1 ? <div className="mt-4">{between}</div> : null}

      {active.length ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {active.map((a) => (
            <Link key={a.label} href={href(a.clear)} scroll={false} className="inline-flex items-center gap-1.5 rounded border border-brand bg-brand-tint px-2.5 py-1 text-sm hover:bg-brand hover:text-paper">
              {a.label} <X className="h-3.5 w-3.5" />
            </Link>
          ))}
          <Link href={href({ cat: undefined, brand: undefined, shop: undefined, min: undefined, max: undefined, stock: undefined, compare: undefined })} className="text-sm text-brand hover:underline">
            {t.clearFilters}
          </Link>
        </div>
      ) : null}

      <div className="mt-5 grid gap-6 border-t border-line pt-5 lg:grid-cols-[14rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-auto pe-1">{sidebar}</div>
        </aside>
        <details className="group rounded-md border border-line lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 font-medium">
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              {t.filters}
              {active.length ? <span className="rounded bg-brand px-1.5 text-xs text-paper">{active.length}</span> : null}
            </span>
            <span className="text-ink-soft transition group-open:rotate-180">▾</span>
          </summary>
          <div className="border-t border-line p-4">{sidebar}</div>
        </details>

        <div>
          {r.items.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {r.items.map((p, i) => (
                <ProductCard offer={shop ? p.offers.find(o => o.shop === shop && o.inStock && o.price > 0) : undefined} key={p.id} p={p} t={t} lang={lang} priority={i < 2} />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-line bg-mist p-10 text-center">
              <p className="font-medium">{t.noResults}</p>
              <p className="mt-1 text-sm text-ink-soft">{t.noResultsTip}</p>
              {(params.min || params.max) && (
                <Link prefetch={false} href={href({ min: undefined, max: undefined })}
                  className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand px-4 font-semibold text-paper">
                  {lang === "ar" ? "عرض كل الأسعار" : "Voir tous les prix"}
                </Link>
              )}
            </div>
          )}

          {r.pages > 1 ? (
            <nav aria-label={t.page} className="mt-10 flex flex-wrap items-center justify-center gap-1.5 text-sm">
              {r.page > 1 ? (
                <Link rel="prev" href={href({ page: r.page - 1 > 1 ? String(r.page - 1) : undefined })} className="rounded border border-line px-3 py-1.5 hover:border-brand hover:text-brand">
                  {t.prev}
                </Link>
              ) : null}
              {pageLinks.map((n, i) =>
                n === "…" ? (
                  <span key={`e${i}`} className="px-2 text-ink-soft">
                    …
                  </span>
                ) : (
                  <Link key={n} href={href({ page: n > 1 ? String(n) : undefined })} aria-current={n === r.page ? "page" : undefined} className={`min-w-9 rounded border px-2.5 py-1.5 text-center num ${n === r.page ? "border-brand bg-brand text-paper" : "border-line hover:border-brand hover:text-brand"}`}>
                    {n}
                  </Link>
                ),
              )}
              {r.page < r.pages ? (
                <Link rel="next" href={href({ page: String(r.page + 1) })} className="rounded border border-line px-3 py-1.5 hover:border-brand hover:text-brand">
                  {t.next}
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>
      {schema && r.items.length ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: title,
            numberOfItems: r.total,
            itemListElement: r.items.map((p, i) => ({ "@type": "ListItem", position: (r.page - 1) * 24 + i + 1, url: abs(lang, `/produit/${p.slug}`), name: p.title })),
          }}
        />
      ) : null}
    </div>
  );
}
