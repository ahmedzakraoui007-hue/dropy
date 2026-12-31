"use client";

import Link from "next/link";
import { useState } from "react";
import ProductImage from "./ProductImage";
import PriceRuler, { type RulerOffer } from "./PriceRuler";

export type StageItem = { id: string; href: string; title: string; brand: string; images: string[]; offers: RulerOffer[]; gap: string; compare: string };

export default function HeroStage({ items, ar }: { items: StageItem[]; ar: boolean }) {
  const [index, pick] = useState(0);
  const item = items[index];
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 gap-y-4 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-x-12">
      <Link prefetch={false} href={item.href} aria-label={item.title} className="block size-[6.5rem] self-center lg:row-span-2 lg:size-[19rem]">
        <ProductImage key={item.id} images={item.images} alt={item.title} lazy={false} priority className="stage-photo size-full object-contain" />
      </Link>
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-6 gap-y-2 self-end lg:min-h-[5.25rem] lg:flex-nowrap">
        <Link prefetch={false} href={item.href} className="group min-w-0">
          <span className="text-[15px] text-ink-soft" dir="ltr">{item.brand}</span>
          <span dir="auto" className="line-clamp-2 min-h-[2.5em] text-lg lg:min-h-0 font-bold leading-tight group-hover:text-brand sm:text-2xl">{item.title}</span>
        </Link>
        {items.length > 1 && (
          <div role="group" aria-label={ar ? "بدّل المنتج" : "Changer de produit"} className="flex shrink-0 gap-1 sm:gap-1.5">
            {items.map((x, i) => (
              <button key={x.id} type="button" aria-label={x.title} aria-pressed={i === index} onClick={() => pick(i)}
                className="size-10 border-b-[3px] border-transparent bg-paper p-0.5 opacity-60 hover:opacity-100 aria-pressed:border-ink aria-pressed:opacity-100 sm:size-14">
                <ProductImage images={x.images} alt="" className="size-full object-contain" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="col-span-2 min-w-0 lg:col-span-1 lg:col-start-2">
        <PriceRuler key={item.id} offers={item.offers} ar={ar} sweep />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <strong className="text-lg font-bold">{item.gap}</strong>
          <Link prefetch={false} href={item.href} className="inline-flex min-h-12 items-center rounded-lg bg-ink px-5 font-bold text-paper hover:bg-brand">{item.compare}</Link>
        </div>
      </div>
    </div>
  );
}
