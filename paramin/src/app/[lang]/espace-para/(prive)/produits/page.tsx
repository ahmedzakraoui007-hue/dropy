import Link from "next/link";
import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import { getT, fmtDate } from "@/lib/i18n";
import { fmt } from "@/lib/catalog";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSubscription, hasProAccess, myProducts, type MyRow } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";

const FILTERS = ["first", "behind", "solo", "out", "stale"] as const;
type F = (typeof FILTERS)[number];
const PER = 50;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function MyProducts({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string; q?: string; f?: string; p?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const f = (FILTERS as readonly string[]).includes(sp.f || "") ? (sp.f as F) : null;
  const query = (sp.q || "").trim().slice(0, 80);
  let all = myProducts(shop.id);
  if (query) {
    const words = norm(query).split(/\s+/).filter(Boolean);
    const digits = query.replace(/\D/g, "");
    all = all.filter((r) => {
      if (digits.length >= 8 && [r.p.ean, ...(r.p.eans ?? [])].some((e) => e?.replace(/^0+/, "") === digits.replace(/^0+/, ""))) return true;
      const hay = norm(`${r.p.title} ${r.p.brand ?? ""} ${r.p.ean ?? ""}`);
      return words.every((w) => hay.includes(w));
    });
  }
  const { t } = getT(lang);
  const cutoff = Date.now() - 72 * 3600000;
  const checked = (row: MyRow) => row.p.offers.find(o => o.shop === shop.id)?.checkedAt;
  const matches = (row: MyRow, filter: F) => filter === "stale"
    ? !(Date.parse(checked(row) ?? "") >= cutoff)
    : row.status === filter;
  const counts = Object.fromEntries(FILTERS.map((k) => [k, all.filter((r) => matches(r, k)).length])) as Record<F, number>;
  const rows = f ? all.filter((r) => matches(r, f)) : all;
  const pages = Math.max(1, Math.ceil(rows.length / PER));
  const page = Math.min(pages, Math.max(1, Number(sp.p) || 1));
  const href = (over: { f?: F | null; p?: number }) => {
    const u = new URLSearchParams();
    if (partner.shops.length > 1) u.set("shop", shop.id);
    const nf = over.f !== undefined ? over.f : f;
    if (nf) u.set("f", nf);
    if (query) u.set("q", query);
    if (over.p && over.p > 1) u.set("p", String(over.p));
    const s = u.toString();
    return lp(lang, "/espace-para/produits") + (s ? `?${s}` : "");
  };
  const pq = partner.shops.length > 1 ? `?shop=${encodeURIComponent(shop.id)}` : "";
  const badge = (r: MyRow) =>
    r.status === "first" ? (
      <span className="rounded bg-brand-tint px-1.5 py-0.5 text-xs font-semibold text-brand">{pt.stFirst}</span>
    ) : r.status === "solo" ? (
      <span className="rounded bg-[#eef2ff] px-1.5 py-0.5 text-xs font-semibold text-[#4338ca]">{pt.stSolo}</span>
    ) : r.status === "out" ? (
      <span className="rounded bg-mist px-1.5 py-0.5 text-xs font-semibold text-ink-soft">{pt.pvOut}</span>
    ) : (
      <span className="rounded bg-deal-tint px-1.5 py-0.5 text-xs font-semibold text-deal num">{pt.stBehind(r.rank, r.of, Math.round(r.gapPct * 10) / 10)}</span>
    );
  const chips: [F | null, string, number][] = [[null, pt.fAll, all.length], ["first", pt.stFirst, counts.first], ["behind", pt.stBehindShort, counts.behind], ["solo", pt.stSolo, counts.solo], ["out", pt.pvOut, counts.out], ["stale", t.checkPrice, counts.stale]];

  return (
    <div>
      <form className="relative max-w-xl" action={lp(lang, "/espace-para/produits")}>
        {partner.shops.length > 1 ? <input type="hidden" name="shop" value={shop.id} /> : null}
        {f ? <input type="hidden" name="f" value={f} /> : null}
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
        <input name="q" defaultValue={query} placeholder={pt.myProductsSearch} className="w-full rounded-xl border border-line py-2.5 pe-3 ps-9 outline-none focus:border-brand" />
      </form>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {chips.map(([k, label, n]) => (
          <Link key={label} href={href({ f: k, p: 1 })} className={`rounded-full border px-3 py-1 ${k === f ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>
            {label} <span className={`num ${k === f ? "text-white/80" : "text-ink-soft"}`}>{n.toLocaleString("fr-FR")}</span>
          </Link>
        ))}
      </div>
      {rows.length ? (
        <ul className="mt-4 divide-y divide-line rounded-lg border border-line text-sm">
          {rows.slice((page - 1) * PER, page * PER).map((r) => (
            <li key={r.p.id}>
              <Link href={lp(lang, `/espace-para/produit/${r.p.slug}`) + pq} className="flex items-center gap-3 px-3 py-2.5 hover:bg-mist/60">
                <span className="h-10 w-10 shrink-0">
                  <ProductImage images={r.p.images} alt="" className="h-full w-full object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs uppercase text-ink-soft">{r.p.brand}</span>
                  <span className="line-clamp-1" dir="auto">{r.p.title}</span>
                  <span className="block text-xs text-ink-soft">{checked(r) ? fmtDate(checked(r), lang, true) : t.unknownDate}</span>
                </span>
                <span className="shrink-0 text-end">
                  <span className="block font-semibold num">{fmt(r.mine)} DT</span>
                  {badge(r)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noResult}</p>
      )}
      {pages > 1 ? (
        <nav className="mt-4 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={href({ p: page - 1 })} className="rounded-md border border-line px-3 py-1.5 hover:border-brand">{pt.prev}</Link> : <span />}
          <span className="text-ink-soft num">{pt.pageOf(page, pages)}</span>
          {page < pages ? <Link href={href({ p: page + 1 })} className="rounded-md border border-line px-3 py-1.5 hover:border-brand">{pt.next}</Link> : <span />}
        </nav>
      ) : null}
    </div>
  );
}
