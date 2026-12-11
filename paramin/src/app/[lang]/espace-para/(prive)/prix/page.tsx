import Link from "next/link";
import { Download, Search } from "lucide-react";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSettings, getSubscription, hasProAccess, positioning, visibility, type Line } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";
import PartnerTable from "@/components/PartnerTable";

const FILTERS = ["quick", "traffic", "followed"] as const;
type Filter = (typeof FILTERS)[number];
const SORTS = ["impact", "dt", "pct"] as const;
type Sort = (typeof SORTS)[number];
const PER = 50;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function Prices({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string; f?: string; q?: string; s?: string; p?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const f = (FILTERS as readonly string[]).includes(sp.f || "") ? (sp.f as Filter) : null;
  const sort = (SORTS as readonly string[]).includes(sp.s || "") ? (sp.s as Sort) : "impact";
  const query = (sp.q || "").trim().slice(0, 80);
  const pos = positioning(shop.id);
  const [settings, vis] = await Promise.all([getSettings(partner.supabase, shop.id), f === "traffic" ? visibility(partner.supabase, shop.id, 30) : null]);
  const followed = new Set(settings.followed);
  const gapPct = (l: Line) => ((l.mine - l.other) * 100) / l.other;
  let losses = pos.losses;
  if (query) {
    const words = norm(query).split(/\s+/).filter(Boolean);
    losses = losses.filter((l) => {
      const hay = norm(`${l.p.title} ${l.p.brand ?? ""} ${l.p.ean ?? ""}`);
      return words.every((w) => hay.includes(w));
    });
  }
  if (f === "quick") losses = losses.filter((l) => gapPct(l) < 3);
  if (f === "followed") losses = losses.filter((l) => followed.has(l.otherShop));
  if (f === "traffic" && vis) losses = losses.filter((l) => vis.impressionsByProduct.has(l.p.id)).sort((a, b) => (vis.impressionsByProduct.get(b.p.id) || 0) - (vis.impressionsByProduct.get(a.p.id) || 0));
  else if (sort === "dt") losses = [...losses].sort((a, b) => b.diff - a.diff);
  else if (sort === "pct") losses = [...losses].sort((a, b) => gapPct(b) - gapPct(a));
  else if (f === "quick") losses = [...losses].sort((a, b) => gapPct(a) - gapPct(b));
  const pages = Math.max(1, Math.ceil(losses.length / PER));
  const page = Math.min(pages, Math.max(1, Number(sp.p) || 1));
  const href = (over: { f?: Filter | null; s?: Sort; p?: number }) => {
    const u = new URLSearchParams();
    if (partner.shops.length > 1) u.set("shop", shop.id);
    const nf = over.f !== undefined ? over.f : f;
    if (nf) u.set("f", nf);
    if (query) u.set("q", query);
    const ns = over.s || sort;
    if (ns !== "impact") u.set("s", ns);
    if (over.p && over.p > 1) u.set("p", String(over.p));
    const s = u.toString();
    return lp(lang, "/espace-para/prix") + (s ? `?${s}` : "");
  };
  const chips: [Filter | null, string][] = [
    [null, pt.fAll],
    ["quick", pt.fQuick],
    ["traffic", pt.fTraffic],
    ...(followed.size ? [["followed", pt.fFollowed] as [Filter, string]] : []),
  ];

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <form className="relative min-w-0 flex-1 sm:max-w-md" action={lp(lang, "/espace-para/prix")}>
            {partner.shops.length > 1 ? <input type="hidden" name="shop" value={shop.id} /> : null}
            {f ? <input type="hidden" name="f" value={f} /> : null}
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input name="q" defaultValue={query} placeholder={pt.searchProducts} className="w-full rounded-md border border-line py-2 pe-3 ps-9 text-sm outline-none focus:border-brand" />
          </form>
          <div className="flex items-center gap-1 text-sm">
            <span className="text-ink-soft">{pt.sortLabel} :</span>
            {(
              [
                ["impact", pt.sortImpact],
                ["dt", pt.sortGapDt],
                ["pct", pt.sortGapPct],
              ] as [Sort, string][]
            ).map(([k, label]) => (
              <Link key={k} href={href({ s: k, p: 1 })} className={`rounded px-2 py-1 ${k === sort ? "bg-mist font-medium text-ink" : "text-ink-soft hover:text-ink"}`}>
                {label}
              </Link>
            ))}
          </div>
          <a href={`${lp(lang, "/espace-para/export")}?type=prix&shop=${encodeURIComponent(shop.id)}`} className="ms-auto inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium hover:border-brand hover:text-brand">
            <Download className="h-4 w-4" />
            {pt.exportCsv}
          </a>
        </div>
        <h2 className="text-lg font-semibold">{pt.lossesTitle}</h2>
        <p className="mb-3 text-sm text-ink-soft">{pt.lossesSub}</p>
        <div className="mb-3 flex flex-wrap gap-2 text-sm">
          {chips.map(([k, label]) => (
            <Link key={label} href={href({ f: k, p: 1 })} className={`rounded-full border px-3 py-1 ${k === f ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>
              {label}
            </Link>
          ))}
        </div>
        {losses.length ? (
          <PartnerTable lines={losses.slice((page - 1) * PER, page * PER)} total={losses.length} pt={pt} lang={lang} mode="loss" />
        ) : (
          <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noResult}</p>
        )}
        {pages > 1 ? (
          <nav className="mt-4 flex items-center justify-between text-sm">
            {page > 1 ? (
              <Link href={href({ p: page - 1 })} className="rounded-md border border-line px-3 py-1.5 hover:border-brand">
                {pt.prev}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-ink-soft num">{pt.pageOf(page, pages)}</span>
            {page < pages ? (
              <Link href={href({ p: page + 1 })} className="rounded-md border border-line px-3 py-1.5 hover:border-brand">
                {pt.next}
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </section>
      {f || query ? null : (
        <section>
          <h2 className="text-lg font-semibold">{pt.winsTitle}</h2>
          <p className="mb-3 text-sm text-ink-soft">{pt.winsSub}</p>
          <PartnerTable lines={pos.wins.slice(0, 100)} total={pos.wins.length} pt={pt} lang={lang} mode="win" />
        </section>
      )}
    </div>
  );
}
