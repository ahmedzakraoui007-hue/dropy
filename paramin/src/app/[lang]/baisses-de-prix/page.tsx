import { framed } from "@/lib/photo-frame";
import { assess } from "@/lib/quality";
import { getShopSettings } from "@/lib/shop-settings";
import ShareButtons from "@/components/ShareButtons";
import type { Metadata } from "next";
import Link from "next/link";
import { activeShops, CATEGORY_IDS, fmt, getCatalog, getShop, promos } from "@/lib/catalog";
import { weeklyDrops } from "@/lib/history";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";
import JsonLd from "@/components/JsonLd";

export const revalidate = 3600;

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ cat?: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const { cat } = await searchParams;
  const title=lang==="ar"?"تخفيضات البارافارماسي في تونس | Paramini":"Promos parapharmacie Tunisie · Baisses sur 7 jours | Paramini";
  return {
    title:{absolute:title},
    description:lang==="ar"?"قارن انخفاض الأسعار بالدينار في آخر أسبوع والتخفيضات المعلنة من المتاجر حسب النسبة.":"Comparez les baisses de prix mesurées sur une semaine en dinars et les promotions annoncées par les boutiques, classées par pourcentage.",
    alternates: alternates(lang, "/baisses-de-prix"),
    robots: cat ? { index: false, follow: true } : undefined,
    openGraph: { title, url: lp(lang, "/baisses-de-prix") },
  };
}

function Card({ href, images, brand, title, price, was, pct, shop, lang }: { href: string; images: string[]; brand: string | null; title: string; price: number; was: number; pct: number; shop: string; lang: Lang }) {
  const { t } = getT(lang);
  const cur = lang === "ar" ? "د.ت" : "DT";
  return (
    <Link href={href} className="group flex flex-col bg-paper">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-line p-3 transition-colors group-hover:border-brand">
        <ProductImage images={images} alt={title} className="h-full w-full object-contain" />
        <span className="absolute start-2 top-2 rounded-md bg-deal px-2 py-1 text-xs font-bold text-paper"><bdi className="num">−{Math.round(pct)}%</bdi></span>
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        {brand ? <span className="text-[13px] text-ink-soft">{brand}</span> : null}
        <h3 className="mt-0.5 line-clamp-2 text-sm leading-snug group-hover:text-brand" dir="auto">
          {title}
        </h3>
        <div className="mt-auto pt-2.5">
          <span className="text-xl font-extrabold leading-tight tracking-tight num">{fmt(price)} {cur}</span>{" "}
          <s className="text-xs text-ink-soft num">{fmt(was)} {cur}</s>
          <span className="block text-sm font-medium text-deal num">−{fmt(was-price)} {cur}</span>
          <span className="mt-0.5 block text-xs text-ink-soft">{t.atShop(shop)}</span>
        </div>
      </div>
    </Link>
  );
}

export default async function Drops({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ cat?: string }> }) {
  const { lang } = await params;
  const { cat: rawCat } = await searchParams;
  const { t } = getT(lang);
  const cat = rawCat && (CATEGORY_IDS as readonly string[]).includes(rawCat) ? rawCat : undefined;
  const settings=await getShopSettings();
  const now=Date.now();
  const drops=weeklyDrops(7,Infinity).filter(d=>{
    if(cat && d.p.category!==cat)return false;
    const result=assess(d.p,settings,now);
    return !result.conflict && !result.unusual && result.offers.length>=2 && result.offers[0].price===d.now && result.offers[0].shop===d.p.offers.find(o=>o.inStock)?.shop;
  }).sort((a,b)=>(b.before-b.now)-(a.before-a.now)||b.pct-a.pct).slice(0,24);
  const list=promos(Infinity,cat).filter(x=>{
    const r=assess(x.p,settings,now);
    return !r.conflict && !r.unusual && r.offers.some(o=>o.shop===x.offer.shop);
  }).sort((a,b)=>b.pct-a.pct).slice(0,48);
  const ar=lang==="ar";
  const shops = activeShops().length;
  const base = lp(lang, "/baisses-de-prix");
  const cats = CATEGORY_IDS.filter((c) => c !== "autres");
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="pm-display text-[clamp(1.9rem,4.4vw,3.5rem)] leading-[1.08]">{t.dropsTitle}</h1>
      <p className="mt-1 max-w-3xl text-ink-soft">{t.dropsIntro(shops, fmtDate(getCatalog().generatedAt, lang))}</p>
      <nav className="scrollbar-none mt-4 flex gap-2 overflow-x-auto text-sm">
        <Link href={base} className={`shrink-0 rounded-md border-2 px-3 py-1.5 font-medium ${!cat ? "border-ink bg-ink text-white" : "border-line hover:border-brand"}`}>
          {t.allCats}
        </Link>
        {cats.map((c) => (
          <Link key={c} href={`${base}?cat=${c}`} className={`shrink-0 rounded-md border-2 px-3 py-1.5 font-medium ${cat === c ? "border-ink bg-ink text-white" : "border-line hover:border-brand"}`}>
            {t.catNames[c]}
          </Link>
        ))}
      </nav>

      <Link href={lp(lang, "/petits-prix")} className="mt-4 inline-flex rounded-xl bg-brand-tint px-4 py-3 text-sm font-semibold text-brand-deep">
        {lang === "ar" ? "اختيارات حتى 50 د.ت" : "La sélection à 50 DT maximum"}
      </Link>
      <section className="pt-8">
        <ShareButtons url={abs(lang,"/baisses-de-prix")+(cat?"?cat="+cat:"")} text={t.dropsTitle} labels={{share:t.share, whatsapp:t.shareWhatsapp,facebook:t.shareFacebook,copy:t.copyLink,copied:t.copied}}/>
        <h2 className="pm-display mt-3 text-[1.5rem] md:text-[1.9rem]">{ar?"أكبر انخفاض بالدينار خلال 7 أيام":"Les plus fortes baisses en dinars sur 7 jours"}</h2>
        <p className="mb-4 text-sm text-ink-soft">{ar?"نقارن أقل سعر مسجّل منذ أسبوع بأقل سعر متوفر لدى متجرين على الأقل دون التوصيل.":"Écart entre le minimum relevé il y a 7 jours et le dernier minimum hors livraison. Au moins deux boutiques en stock, vérifiées depuis moins de 72 h."}</p>
        {drops.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {drops.map((d) => (
              <Card key={d.p.id} href={lp(lang, `/produit/${d.p.slug}`)} images={framed(d.p)} brand={d.p.brand} title={d.p.title} price={d.now} was={d.before} pct={d.pct} shop={getShop(d.p.offers.find((o) => o.inStock)?.shop || "")?.name || ""} lang={lang} />
            ))}
          </div>
        ) : (
          <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{ar?"لا توجد تخفيضات تستوفي الشروط حاليا.":"Aucune baisse ne remplit ces critères pour le moment."}</p>
        )}
      </section>

      <section className="pt-10">
        <h2 className="pm-display text-[1.5rem] md:text-[1.9rem]">{t.promosTitle} · {ar?"حسب النسبة":"par pourcentage"}</h2>
        <p className="mb-4 text-sm text-ink-soft">{t.promosSub}</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {list.map((x) => (
            <Card key={x.p.id} href={lp(lang, `/produit/${x.p.slug}`)} images={framed(x.p)} brand={x.p.brand} title={x.p.title} price={x.offer.price} was={x.offer.regular!} pct={x.pct} shop={getShop(x.offer.shop)?.name || x.offer.shop} lang={lang} />
          ))}
        </div>
      </section>
      {!!(drops.length||list.length) && <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: t.dropsTitle, url: abs(lang, "/baisses-de-prix"), itemListElement: (drops.length?drops:list).slice(0, 20).map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(lang, `/produit/${x.p.slug}`), name: x.p.title })) }} />}
    </div>
  );
}
