import Link from "next/link";
import ProductImage from "./ProductImage";

export type TypeLink = { href: string; name: string; images: string[] };

export default function TypeStrip({ items, label, fill = false }: { items: TypeLink[]; label: string; fill?: boolean }) {
  return (
    <nav aria-label={label} className={`scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 ${fill ? "lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:px-0" : ""}`}>
      {items.map((g, i) => (
        <Link key={g.href} prefetch={false} href={g.href} className={`flex w-[7.25rem] shrink-0 flex-col items-center rounded-lg px-1 py-2 text-center text-[13px] font-semibold leading-tight hover:bg-mist ${fill ? "lg:w-auto" : "lg:w-32"}`}>
          <ProductImage images={g.images} alt="" lazy={i > 4} className={`mb-2 size-24 object-contain mix-blend-multiply ${fill ? "lg:size-28" : ""}`} />
          {g.name}
        </Link>
      ))}
    </nav>
  );
}
