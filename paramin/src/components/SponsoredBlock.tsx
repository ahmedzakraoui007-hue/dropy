import { getT } from "@/lib/i18n";
import type { Lang } from "@/lib/site";
import type { Product } from "@/lib/catalog";
import { shopPriceFor, type Placement, type Sponsorship } from "@/lib/sponsors";
import { getShop } from "@/lib/catalog";
import ProductCard from "./ProductCard";
import SponsorTrack from "./SponsorTrack";
import Carousel from "./Carousel";

export default function SponsoredBlock({ s, products, placement, lang, compact = false }: { s: Sponsorship; products: Product[]; placement: Placement; lang: Lang; compact?: boolean }) {
  const shop=s.shop;
  if (shop) products=products.filter(p=>(shopPriceFor(p,shop)??0)>0);
  if (products.length < 2) return null;
  const { t } = getT(lang);
  const tagline = lang === "ar" ? s.tagline_ar : s.tagline_fr;
  const note = s.shop ? (lang === "ar" ? "مساحة مموّلة من البارافارماسي. الترتيب حسب السعر في المقارن ما يتبدّلش." : "Mise en avant financée par la parapharmacie. Le classement par prix du comparateur reste inchangé.") : t.sponsorNote;
  return (
    <SponsorTrack id={s.id} placement={placement}>
      <section className="rounded-2xl border border-line bg-mist/60 p-4" aria-label={`${t.sponsored} : ${s.label}`}>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-lg font-semibold">{s.shop ? t.spotlightShop(getShop(s.shop)?.name ?? s.label) : t.spotlight(s.label)}</p>
            {tagline ? <p className="text-sm text-ink-soft">{tagline}</p> : null}
          </div>
          <span className="rounded-md border border-ink-soft/40 px-2 py-0.5 text-xs font-medium text-ink-soft" title={note}>
            {t.sponsored}
          </span>
        </div>
        {compact ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {products.slice(0, 4).map((p) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} offer={s.shop ? { shop: s.shop, price: shopPriceFor(p, s.shop)! } : undefined} />
            ))}
          </div>
        ) : (
          <Carousel label={t.sponsored} prev={t.prev} next={t.next}>
            {products.slice(0, 6).map((p) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} offer={s.shop ? { shop: s.shop, price: shopPriceFor(p, s.shop)! } : undefined} />
            ))}
          </Carousel>
        )}
        <p className="mt-2 text-xs text-ink-soft">{note}</p>
      </section>
    </SponsorTrack>
  );
}
