import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import CategoryIcon from "@/components/CategoryIcon";
import ProductImage from "@/components/ProductImage";

import { getT } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, demandProducts, everydayDeals, guideProducts, heroExamples, promos, stats, type Product } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { GUIDES } from "@/content/guides";
import { homeSeo } from "@/content/seo";
import CompareRow, { CompareHead } from "@/components/CompareRow";
import HomeTabs from "@/components/HomeTabs";

import Faq from "@/components/Faq";

export const revalidate = 3600;



const TYPES: { slug: string; fr: string; ar: string }[] = [
  { slug: "creme-hydratante-visage", fr: "Crème hydratante", ar: "كريم مرطب" },
  { slug: "creme-solaire-visage", fr: "Crème solaire", ar: "واقي الشمس" },
  { slug: "eau-micellaire", fr: "Eau micellaire", ar: "ماء ميسيلار" },
  { slug: "serum-vitamine-c", fr: "Vitamine C", ar: "فيتامين C" },
  { slug: "soin-anti-acne", fr: "Anti-acné", ar: "ضد الحبوب" },
  { slug: "shampoing-antichute", fr: "Antichute", ar: "ضد تساقط الشعر" },
  { slug: "baume-levres", fr: "Baume à lèvres", ar: "بلسم الشفايف" },
  { slug: "magnesium", fr: "Magnésium", ar: "مغنيزيوم" },
  { slug: "creme-change-bebe", fr: "Change bébé", ar: "كريم الحفّاظات" },
  { slug: "dentifrice", fr: "Dentifrice", ar: "معجون أسنان" },
];
const HOME_BRANDS = ["la-roche-posay", "avene", "bioderma", "svr", "vichy", "nuxe", "uriage", "eucerin", "ducray", "mustela", "isdin", "filorga", "caudalie", "lierac", "phyto", "acm", "isispharma", "rilastil", "gum", "chicco", "nuk", "tommee-tippee"];

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const s = stats();
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };
  return {
    title: { absolute: fill(seo.title, v) },
    description: fill(seo.description, v),
    alternates: alternates(lang, "/"),
    openGraph: { title: fill(seo.title, v), description: fill(seo.description, v), url: lp(lang, "/") },
  };
}

function SectionHead({ id, title, href, more }: { id?: string; title: string; href?: string; more?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-5 gap-y-1 sm:mb-5">
      <h2 id={id} className="pm-display text-[1.4rem] leading-[1.15] sm:text-[1.7rem]">{title}</h2>
      {href && (
        <Link prefetch={false} href={href} className="inline-flex min-h-9 items-center text-sm font-semibold text-brand underline underline-offset-4 hover:text-brand-deep">
          {more}
        </Link>
      )}
    </div>
  );
}

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const ar = lang === "ar";
  const { t } = getT(lang);
  const s = stats();
  const sponsor = pickSponsor(await getSponsorships(), "home");
  const popular = [...new Map([...demandProducts(DEMAND, 8), ...heroExamples(12)].map((p) => [p.id, p])).values()].slice(0, 8);
  const used = new Set(popular.map((p) => p.id));
  const drops = promos(80).map((x) => x.p).filter((p) => !used.has(p.id)).slice(0, 8);
  drops.forEach((p) => used.add(p.id));
  const small = everydayDeals(80).filter((p) => !used.has(p.id) && p.minPrice != null && p.minPrice <= 50).slice(0, 8);
  const lists: { name: string; items: Product[]; href: string; more: string }[] = [
    { name: ar ? "الأكثر مقارنة" : "Les plus comparés", items: popular, href: lp(lang, "/recherche"), more: ar ? "شوف كل المنتجات" : "Voir tous les produits" },
    { name: ar ? "في التخفيض" : "En promotion", items: drops, href: lp(lang, "/baisses-de-prix"), more: ar ? "شوف كل التخفيضات" : "Voir toutes les baisses" },
    { name: ar ? "أقل من 50 د.ت" : "Moins de 50 DT", items: small, href: lp(lang, "/petits-prix"), more: ar ? "شوف كل الأسعار الصغيرة" : "Voir tous les petits prix" },
  ].filter((l) => l.items.length > 0);
  const cats = categoryCounts();
  const types = TYPES.flatMap(({ slug, ...name }) => {
    const g = GUIDES.find((x) => x.slug === slug);
    const item = g && guideProducts(g.cat, g.match, g.exclude).items.find((p) => p.images.length > 1);
    return g && item ? [{ slug, name: name[lang], images: item.images }] : [];
  });
  const known = new Map(brands().map((b) => [b.slug, b]));
  const topBrands = HOME_BRANDS.flatMap((slug) => known.get(slug) ?? []);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers);
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };

  return (
    <>
    <div className="mx-auto max-w-7xl px-4">
      <BasketReturn lang={lang} />
      <nav aria-label={ar ? "أنواع المنتجات" : "Types de produits"} className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 pt-4 lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:px-0">
        {types.map((g, i) => (
          <Link key={g.slug} prefetch={false} href={lp(lang, "/guide/" + g.slug)} className="flex w-[7.25rem] shrink-0 flex-col items-center rounded-lg px-1 py-2 text-center text-[13px] font-semibold leading-tight hover:bg-mist lg:w-auto">
            <ProductImage images={g.images} alt="" lazy={i > 4} className="mb-2 size-24 object-contain mix-blend-multiply lg:size-28" />
            {g.name}
          </Link>
        ))}
      </nav>
      <section className="pt-6 sm:pt-8">
        <h1 className="pm-display text-[1.65rem] leading-[1.1] sm:text-[2.1rem]">{ar ? "قارن أسعار البارافارماسي في تونس" : "Comparez les prix des parapharmacies en Tunisie"}</h1>
        <p className="mb-4 mt-2 text-base text-ink-soft">
          {ar ? `نفس المنتج في ${s.shops} بارافارماسي: الأرخص يظهر الأول، والأسعار تتجدّد كل ليلة.` : `Le même produit dans ${s.shops} paras : le moins cher s’affiche en premier, prix relevés chaque nuit.`}
        </p>
        <HomeTabs names={lists.map((l) => l.name)} label={ar ? "قوائم المنتجات" : "Listes de produits"}>
          {lists.map((l, n) => (
            <div key={l.name}>
              <CompareHead t={t} />
              {l.items.map((p, i) => <CompareRow key={p.id} p={p} t={t} lang={lang} priority={n === 0 && i < 2} />)}
              <Link prefetch={false} href={l.href} className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 hover:text-brand-deep">{l.more}</Link>
            </div>
          ))}
        </HomeTabs>
      </section>
      <RecentlyViewed lang={lang} />

      {sponsor && <div className="pt-10">
        <SponsoredBlock s={sponsor} products={await sponsorProducts(sponsor)} placement="home" lang={lang} />
      </div>}

      <section className="pt-12 sm:pt-16">
        <SectionHead title={t.categories} />
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
          {CATEGORY_IDS.filter((c) => cats[c] && c !== "autres").map((c) => (
            <li key={c}>
              <Link prefetch={false} href={lp(lang, "/categorie/" + c)} className="flex h-full min-h-16 items-center gap-3 rounded-xl border border-line px-3 py-2.5 hover:border-brand hover:bg-mist sm:px-4">
                <CategoryIcon id={c} className="size-5 shrink-0 text-brand" />
                <span className="min-w-0"><span className="block font-semibold leading-tight">{t.catNames[c]}</span>
                <span className="block text-[13px] text-ink-soft">{t.productsCount(cats[c])}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="pt-12 sm:pt-16">
        <SectionHead title={t.brands} href={lp(lang, "/marques")} more={t.allBrands} />
        <ul className="flex flex-wrap gap-2" dir="ltr">
          {topBrands.map((b) => (
            <li key={b.slug}>
              <Link prefetch={false} href={lp(lang, "/marque/" + b.slug)} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 font-semibold hover:border-brand hover:text-brand">{b.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-12 pt-12 sm:pt-16 lg:grid-cols-[2fr_1fr]">
        <div>
          <SectionHead title={t.guidesHome} href={lp(lang, "/guides")} more={t.seeAll} />
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {GUIDES.slice(0, 8).map(g => (
              <li key={g.slug} className="border-t border-line">
                <Link prefetch={false} href={lp(lang, "/guide/" + g.slug)} className="flex min-h-14 items-center py-2 text-base font-medium underline-offset-4 hover:text-brand hover:underline">{t.guideH1(g[lang].name)}</Link>
              </li>
            ))}
            <li className="border-t border-line">
              <Link prefetch={false} href={lp(lang, "/observatoire")} className="flex min-h-14 items-center py-2 text-base font-medium underline-offset-4 hover:text-brand hover:underline">{ar ? "مرصد الأسعار في تونس" : "Observatoire des prix en Tunisie"}</Link>
            </li>
          </ul>
        </div>
        <div>
          <SectionHead title={t.shopsBlock} href={lp(lang, "/paras")} more={t.seeAll} />
          <details className="rounded-xl border border-line px-4">
            <summary className="cursor-pointer py-3 font-semibold text-brand-deep">{lang==="ar"?"عرض كل المتاجر":"Afficher les boutiques"} · {shops.length}</summary>
          <ul className="divide-y divide-line text-sm">
            {shops.map((sh) => (
              <li key={sh.id} className="flex items-center justify-between py-1.5">
                <Link href={lp(lang, "/paras/"+sh.id)} className="hover:text-brand hover:underline">
                  {sh.name}
                </Link>
                <span className="text-xs text-ink-soft num">{t.productsCount(sh.offers)}</span>
              </li>
            ))}
          </ul>
          </details>
          <p className="mt-4 rounded-xl bg-mist p-4 text-sm">
            {t.paraLine}{" "}
            <Link href={lp(lang, "/ajouter-ma-para")} className="font-medium text-brand hover:underline">
              {t.addPara}
            </Link>
          </p>
        </div>
      </section>

      <section className="grid gap-6 border-t border-line pt-10 mt-12 md:grid-cols-3">
        {seo.blocks.map((b) => (
          <div key={b.h2}>
            <h2 className="font-semibold">{fill(b.h2, v)}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{fill(b.text, v)}</p>
          </div>
        ))}
      </section>
    </div>
    <Faq title={t.faqTitle} items={seo.faq.map((f) => ({ q: fill(f.q, v), a: fill(f.a, v) }))} />
    </>
  );
}
