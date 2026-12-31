import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ShareButtons from "@/components/ShareButtons";
import JsonLd from "@/components/JsonLd";
import { campaigns } from "@/lib/campaign";
import { popularIn } from "@/lib/catalog";
import { currentOffers } from "@/lib/current-offers";
import { getShopSettings } from "@/lib/shop-settings";
import { getT } from "@/lib/i18n";
import { abs, alternates, lp, type Lang } from "@/lib/site";

export const revalidate = 3600;
const path = "/petits-prix";
type Props = { params: Promise<{lang: Lang}> };

function copy(lang: Lang) {
  return lang === "ar" ? {
    title: "منتجات بارافارماسي في تونس حتى 50 د.ت",
    description: "قارن أسعار العناية بالبشرة والشعر والأسنان ومنتجات الأطفال حتى 50 د.ت للمنتج دون التوصيل. افتح المنتج لمقارنة البائعين وتفعيل تنبيه السعر."
  } : {
    title: "Parapharmacie en Tunisie à 50 DT maximum",
    description: "Comparez les soins visage, cheveux, bébé et hygiène à 50 DT maximum par produit, hors livraison. Ouvrez une fiche pour comparer les vendeurs et créer une alerte de prix."
  };
}

export async function generateMetadata({params}: Props) {
  const {lang} = await params;
  return {...copy(lang), alternates: alternates(lang, path), openGraph: {...copy(lang), url: abs(lang, path)}};
}

export default async function Page({params}: Props) {
  const {lang} = await params;
  const {t} = getT(lang);
  const ar = lang === "ar";
  const {title, description} = copy(lang);
  const settings = await getShopSettings();
  const groups = campaigns.map(category => {
    const products = popularIn(category, 300).flatMap(p => {
      const offers = currentOffers(p, settings);
      return offers.length >= 2 && offers[0].price <= 50 ? [{p, offer: offers[0]}] : [];
    }).slice(0, 4);
    return {category, products};
  });
  const items = groups.flatMap(group => group.products);
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="rounded-3xl bg-brand-tint p-5 sm:p-8">
        <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{title}</h1>
        <p className="my-3 max-w-3xl text-sm leading-relaxed">{description}</p>
        <ShareButtons url={abs(lang, path)} text={title} labels={{ share: t.share, whatsapp: t.shareWhatsapp, facebook: t.shareFacebook, copy: t.copyLink, copied: t.copied }} />
      </header>
      <nav className="my-4 flex flex-wrap gap-2">
        {groups.map(({category}) => <a key={category} href={"#" + category} className="rounded-full border border-line px-3 py-2.5 text-sm font-semibold hover:bg-mist">{t.catNames[category]}</a>)}
      </nav>
      {groups.map(({category, products}, index) => (
        <section key={category} id={category} className="scroll-mt-36 border-t border-line py-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">{t.catNames[category]}</h2>
            <Link prefetch={false} className="py-2 text-sm font-semibold text-brand-deep underline" href={lp(lang, "/categorie/" + category) + "?stock=1&max=50"}>
              {ar ? "كل المنتجات حتى 50 د.ت" : "Tout voir jusqu’à 50 DT"}
            </Link>
          </div>
          {products.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {products.map(({p, offer}, i) => <ProductCard key={p.id} p={p} offer={offer} t={t} lang={lang} priority={!index && i < 2} />)}
          </div> : <p className="text-sm text-ink-soft">{ar ? "لا توجد مقارنة حديثة حالياً." : "Aucune comparaison récente dans cette sélection."}</p>}
        </section>
      ))}
      {items.length > 0 && <JsonLd data={{
        "@context": "https://schema.org", "@type": "CollectionPage", name: title, description, url: abs(lang, path),
        inLanguage: ar ? "ar-TN" : "fr-TN", mainEntity: {
          "@type": "ItemList", itemListElement: items.map(({p}, i) => ({
            "@type": "ListItem", position: i + 1, url: abs(lang, "/produit/" + p.slug), name: p.title
          }))
        }
      }} />}
    </div>
  );
}
