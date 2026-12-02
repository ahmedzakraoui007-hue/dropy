import Link from "next/link";
import { fmt } from "@/lib/catalog";
import { getShop } from "@/lib/catalog";
import type { Line } from "@/lib/partner";
import type { PartnerDict } from "@/lib/i18n-partner";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "./ProductImage";

export default function PartnerTable({ lines, pt, lang, mode, total }: { lines: Line[]; pt: PartnerDict; lang: Lang; mode: "loss" | "win"; total: number }) {
  const suggest = (l: Line) => fmt(Math.max(0, Math.floor((l.other - 0.1) * 10) / 10));
  return (
    <>
    <ul className="divide-y divide-line rounded-lg border border-line text-sm md:hidden">
      {lines.map((l) => (
        <li key={l.p.id} className="p-3">
          <Link href={lp(lang, `/produit/${l.p.slug}`)} target="_blank" className="flex items-center gap-3 hover:text-brand">
            <span className="h-11 w-11 shrink-0">
              <ProductImage images={l.p.images} alt="" className="h-full w-full object-contain" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs uppercase text-ink-soft">{l.p.brand}</span>
              <span className="line-clamp-2" dir="auto">{l.p.title}</span>
            </span>
          </Link>
          <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            <div>
              <dt className="text-ink-soft">{pt.colYou}</dt>
              <dd className={`text-sm font-semibold num ${mode === "win" ? "text-brand" : ""}`}>{fmt(l.mine)} DT</dd>
            </div>
            <div>
              <dt className="text-ink-soft">{pt.colBest}</dt>
              <dd className="text-sm num">
                {fmt(l.other)} DT <span className="text-xs text-ink-soft">· {getShop(l.otherShop)?.name}</span>
              </dd>
            </div>
            <div>
              <dt className="text-ink-soft">{mode === "loss" ? pt.colGap : pt.colLead}</dt>
              <dd className={`text-sm font-semibold num ${mode === "loss" ? "text-deal" : "text-brand"}`}>
                {mode === "loss" ? "+" : "−"}
                {fmt(l.diff)} DT
              </dd>
            </div>
            {mode === "loss" ? (
              <div>
                <dt className="text-ink-soft">{pt.colSuggest}</dt>
                <dd className="text-sm font-semibold text-brand num">{suggest(l)} DT</dd>
              </div>
            ) : (
              <div>
                <dt className="text-ink-soft">{pt.colShops}</dt>
                <dd className="text-sm num">{l.competitors + 1}</dd>
              </div>
            )}
          </dl>
        </li>
      ))}
      {total > lines.length ? <li className="px-3 py-2 text-xs text-ink-soft">{pt.showing(lines.length, total)}</li> : null}
    </ul>
    <div className="hidden overflow-x-auto rounded-lg border border-line md:block">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-mist text-xs text-ink-soft">
          <tr>
            <th className="px-3 py-2.5 text-start font-medium">{pt.colProduct}</th>
            <th className="px-3 py-2.5 text-end font-medium">{pt.colShops}</th>
            <th className="px-3 py-2.5 text-end font-medium">{pt.colYou}</th>
            <th className="px-3 py-2.5 text-end font-medium">{pt.colBest}</th>
            <th className="px-3 py-2.5 text-end font-medium">{mode === "loss" ? pt.colGap : pt.colLead}</th>
            {mode === "loss" ? <th className="px-3 py-2.5 text-end font-medium">{pt.colSuggest}</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {lines.map((l) => (
            <tr key={l.p.id} className="hover:bg-mist/60">
              <td className="px-3 py-2.5">
                <Link href={lp(lang, `/produit/${l.p.slug}`)} target="_blank" className="flex items-center gap-3 hover:text-brand">
                  <span className="h-10 w-10 shrink-0">
                    <ProductImage images={l.p.images} alt="" className="h-full w-full object-contain" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase text-ink-soft">{l.p.brand}</span>
                    <span className="line-clamp-2" dir="auto">{l.p.title}</span>
                  </span>
                </Link>
              </td>
              <td className="px-3 py-2.5 text-end text-ink-soft num">{l.competitors + 1}</td>
              <td className={`px-3 py-2.5 text-end font-semibold num ${mode === "win" ? "text-brand" : ""}`}>{fmt(l.mine)}</td>
              <td className="px-3 py-2.5 text-end num">
                {fmt(l.other)}
                <span className="block text-xs text-ink-soft">{getShop(l.otherShop)?.name}</span>
              </td>
              <td className={`px-3 py-2.5 text-end font-semibold num ${mode === "loss" ? "text-deal" : "text-brand"}`}>{mode === "loss" ? "+" : "−"}{fmt(l.diff)}</td>
              {mode === "loss" ? <td className="px-3 py-2.5 text-end font-semibold text-brand num">{suggest(l)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
      {total > lines.length ? <p className="border-t border-line px-3 py-2 text-xs text-ink-soft">{pt.showing(lines.length, total)}</p> : null}
    </div>
    </>
  );
}
