import ProductCard from "./ProductCard";
import StockAlertForm from "./StockAlertForm";
import { getGuide, guidesForProduct } from "@/content/guides";
import { getCatalog } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/site";
import { stockLabels } from "@/lib/stock-labels";

const HAIR_LOSS = new Set(["minoxidil", "alopexy"]);

export default function BrandUnavailable({ slug, name, lang, t }: { slug: string; name: string; lang: Lang; t: Dict }) {
  const all = getCatalog().products;
  const own = all.filter((p) => p.brandSlug === slug);
  const medicine = HAIR_LOSS.has(slug);
  const guide = medicine ? getGuide("shampoing-antichute") : undefined;
  const category = own.find((p) => p.category !== "autres")?.category;
  const others = guide || category
    ? all.filter((p) => p.inStockCount >= 2 && (guide ? guidesForProduct(p).includes(guide) : p.category === category)).slice(0, 4)
    : [];
  return (
    <section className="rounded-2xl border border-line bg-mist p-4 md:p-5">
      <h2 className="text-lg font-semibold">{t.brandOutTitle(name)}</h2>
      <p className="mt-1 text-sm text-ink-soft">{t.brandOutText}</p>
      {process.env.PARAMIN_ALERTS !== "0" && own.length > 0 && <StockAlertForm lang={lang} products={own.slice(0, 30).map((p) => ({ id: p.id, title: p.title }))} labels={stockLabels(t, lang)} />}
      {others.length > 0 && (
        <>
          <h2 className="mt-5 text-lg font-semibold">{t.brandOutOther}</h2>
          {medicine && <p className="mt-1 text-sm text-ink-soft">{t.brandOutMedicine}</p>}
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {others.map((p) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
