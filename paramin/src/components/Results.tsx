import { searchIntent } from "@/lib/intent";
import BudgetPicks from "./BudgetPicks";
import Collapsible from "./Collapsible";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { getShop, search, type SortKey } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductCard from "./ProductCard";
import JsonLd from "./JsonLd";
import { abs } from "@/lib/site";
import CategoryIcon from "./CategoryIcon";
import ListingControls from "./ListingControls";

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
  shortcuts,
  children,
  between,
  after,
  excluded,
  schema = false,
}: {
  lang: Lang;
  basePath: string;
  params: ListParams;
  fixed?: { category?: string; brand?: string; shop?: string };
  title: string;
  intro?: React.ReactNode;
  shortcuts?: React.ReactNode;
  children?: React.ReactNode;
  between?: React.ReactNode;
  after?: React.ReactNode;
  excluded?: string[];
  schema?: boolean;
}) {
  const { t } = getT(lang);
  const ar = lang === "ar";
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
      <Link href={to} prefetch={false} scroll={false} aria-current={on ? "true" : undefined} className="flex min-h-11 items-center gap-2 border-b border-line/70 py-1 text-sm hover:text-brand">
        <span className={`grid size-4 shrink-0 place-items-center rounded-sm border ${on ? "border-brand bg-brand text-paper" : "border-ink-soft/60"}`} aria-hidden>{on && <Check className="size-3" />}</span>
        <span className={`min-w-0 break-words ${on ? "font-medium" : ""}`}>{label}</span>
        <span className="ms-auto text-xs text-ink-soft num">{count.toLocaleString("fr-FR")}</span>
      </Link>
    </li>
  );

  const sidebar = (
    <div className="space-y-6">
      <div>
        <Link href={href({ stock: params.stock === "1" ? undefined : "1" })} prefetch={false} scroll={false} aria-current={params.stock === "1" ? "true" : undefined} className="flex min-h-11 items-center gap-2 text-sm hover:text-brand">
          <span className={`grid h-4 w-4 place-items-center rounded-sm border text-[10px] ${params.stock === "1" ? "border-brand bg-brand text-paper" : "border-ink-soft/50"}`}>{params.stock === "1" ? "✓" : ""}</span>
          {t.inStockOnly}
        </Link>
        <Link href={href({ compare: params.compare === "1" ? undefined : "1" })} prefetch={false} scroll={false} aria-current={params.compare === "1" ? "true" : undefined} className="flex min-h-11 items-center gap-2 text-sm hover:text-brand">
          <span className={`grid h-4 w-4 place-items-center rounded-sm border text-[10px] ${params.compare === "1" ? "border-brand bg-brand text-paper" : "border-ink-soft/50"}`}>{params.compare === "1" ? "✓" : ""}</span>
          {t.onlyCompared}
        </Link>
      </div>

      <form action={base} className="space-y-2">
        <p className="border-b border-line pb-1.5 text-sm font-semibold">{t.price}</p>
        {Object.entries(params)
          .filter(([k, v]) => v && !["min", "max", "page"].includes(k))
          .map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
        <div className="flex items-center gap-2">
          <input name="min" inputMode="decimal" defaultValue={params.min} placeholder={t.min} aria-label={t.min} className="min-h-11 min-w-0 flex-1 rounded border border-line bg-paper px-2 text-base focus:border-brand" />
          <span className="text-ink-soft">–</span>
          <input name="max" inputMode="decimal" defaultValue={params.max} placeholder={t.max} aria-label={t.max} className="min-h-11 min-w-0 flex-1 rounded border border-line bg-paper px-2 text-base focus:border-brand" />
        </div>
        <button className="min-h-11 w-full rounded bg-brand px-2 text-sm font-medium text-paper hover:bg-brand-deep">{t.apply}</button>
      </form>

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
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand hover:underline">{t.showMore}</summary>
              <ul className="max-h-72 overflow-auto">{r.facets.brands.slice(12, 120).map((b) => facetLink(brand === b.slug, href({ brand: brand === b.slug ? undefined : b.slug }), <span dir="ltr">{b.name}</span>, b.count, b.slug))}</ul>
            </details>
          ) : null}
        </div>
      ) : null}

      {!fixed.shop && r.facets.shops.length ? (
        <div>
          <p className="mb-1.5 border-b border-line pb-1.5 text-sm font-semibold">{t.shop}</p>
          <ul>{r.facets.shops.slice(0, 6).map(([id, n]) => facetLink(shop === id, href({ shop: shop === id ? undefined : id }), getShop(id)?.name || id, n, id))}</ul>
          {r.facets.shops.length > 6 && <details>
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand hover:underline">{t.showMore}</summary>
            <ul>{r.facets.shops.slice(6).map(([id, n]) => facetLink(shop === id, href({ shop: shop === id ? undefined : id }), getShop(id)?.name || id, n, id))}</ul>
          </details>}
        </div>
      ) : null}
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
      <header className="relative overflow-hidden border-s-4 border-sun bg-linen px-4 py-5 sm:px-7 sm:py-7">
        <div className="relative z-10 min-w-0">
          <h1 className="pm-display max-w-4xl break-words text-[clamp(1.9rem,4.4vw,3.5rem)] leading-[1.08] [overflow-wrap:anywhere]">{title}</h1>
          <p className="mt-2 text-sm text-ink-soft">{t.results(r.total)}{fixed.brand && !params.stock && (ar ? " في الكتالوج" : " au catalogue")}{r.page > 1 && (ar ? " · صفحة " : " · Page ") + r.page}</p>
        </div>
        {fixed.category && <CategoryIcon id={fixed.category} className="pointer-events-none absolute -end-2 -top-2 size-24 -rotate-12 text-brand/[0.08] sm:end-5 sm:top-1/2 sm:size-32 sm:-translate-y-1/2" />}
      </header>
      {shortcuts && r.page === 1 && <div className="mt-3">{shortcuts}</div>}
      {between && r.page === 1 && <div className="mt-4">{between}</div>}
      {intro && !fixed.category && r.page === 1 && !active.length && (
        <div className="mt-3 max-w-4xl text-sm leading-relaxed text-ink-soft">
          <Collapsible more={t.readMore} less={t.readLess}>{intro}</Collapsible>
        </div>
      )}
      {(fixed.category || fixed.brand || fixed.shop || (basePath === "/recherche" && params.q)) && !params.min && !params.max && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
          <span className="font-medium text-ink-soft">{ar ? "الحد الأقصى" : "Prix max."}</span>
          {[30, 50, 80].map(limit => (
            <Link key={limit} prefetch={false} scroll={false} href={href({ max: String(limit), stock: "1" })}
              className="inline-flex min-h-9 items-center border border-line px-2.5 font-semibold text-brand-deep hover:border-brand hover:bg-brand-tint">
              {limit} {cur}
            </Link>
          ))}
        </div>
      )}
      {active.length ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {active.map((a) => (
            <Link key={a.label} href={href(a.clear)} prefetch={false} scroll={false} aria-label={ar ? "إزالة التصفية " + a.label : "Retirer le filtre " + a.label} className="inline-flex min-h-10 items-center gap-1.5 rounded border border-brand bg-brand-tint px-2.5 py-1 text-sm hover:bg-brand hover:text-paper">
              {a.label} <X className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ))}
          <Link prefetch={false} href={href({ cat: undefined, brand: undefined, shop: undefined, min: undefined, max: undefined, stock: undefined, compare: undefined })} className="inline-flex min-h-10 items-center text-sm text-brand hover:underline">
            {t.clearFilters}
          </Link>
        </div>
      ) : null}

      <ListingControls filterLabel={t.filters} activeCount={active.length} sortLabel={t.sortBy} currentSort={sortLabel[sort]}
        filters={sidebar} sorting={SORTS.map(k => (
          <Link key={k} href={href({ sort: k === "pertinence" ? undefined : k })} prefetch={false} scroll={false}
            aria-current={sort === k ? "true" : undefined}
            className={`flex min-h-11 items-center rounded px-2.5 text-sm ${sort === k ? "bg-brand-tint font-semibold text-brand-deep" : "hover:bg-linen"}`}>
            {sortLabel[k]}
          </Link>
        ))}>
          {basePath === "/recherche" && num(params.max) != null && r.items.length > 0 && (
            <div className="mb-4"><BudgetPicks items={r.items} lang={lang} limit={num(params.max)!} shop={shop} /></div>
          )}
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
      </ListingControls>
      {intro && fixed.category && r.page === 1 && !active.length && (
        <details className="mt-9 border-y border-line px-1 py-2 text-sm text-ink-soft">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-brand-deep">{ar ? "عن هذا القسم" : "À propos de ce rayon"}</summary>
          <div className="max-w-4xl pb-3 leading-relaxed">{intro}</div>
        </details>
      )}
      {after && r.page === 1 && <div className="mt-9">{after}</div>}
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
