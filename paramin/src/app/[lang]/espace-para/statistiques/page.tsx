import { redirect, notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import { getProductById, getShop } from "@/lib/catalog";
import { lp, type Lang } from "@/lib/site";
import Spend from "@/components/Spend";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
const labels = {
  fr: ["Audience et panier","24 h","7 jours","30 jours","Sessions","Recherches","Sessions avec ajout","Panier consulté · sessions","Sessions redirigées","Transferts lancés","Transferts indisponibles","Clics individuels","Visites Meta","Visites Meta redirigées","Dépense sur la période ($)","Coût par visite Meta redirigée","Produits vus · sessions","Produits · clics","Boutiques · clics","En attente de données","Clics sur un produit vers au moins 5 boutiques dans la même minute, inclus dans le total","Les sessions par onglet expirent après 30 min d’inactivité. Mesure depuis le 13 décembre 2026. Les clics individuels incluent l’historique. Meta inclut les liens identifiés Facebook et Instagram, y compris le trafic organique. Le coût est une estimation.","Rapport temporairement indisponible"],
  ar: ["الزيارات والسلّة","24 ساعة","7 أيام","30 يوم","الجلسات","عمليات البحث","جلسات فيها إضافة","جلسات فتح السلّة","جلسات انتقلت للبائع","نقل السلّة","تعذّر النقل","نقرات فردية","زيارات ميتا","زيارات ميتا اللي مشات للبائع","المصاريف لنفس الفترة ($)","تكلفة الزيارة المحوّلة","مشاهدات المنتجات حسب الجلسات","نقرات المنتجات","نقرات المتاجر","في انتظار البيانات","نقرات على نفس المنتج لخمسة متاجر أو أكثر في نفس الدقيقة، محسوبة في المجموع","الجلسة لكل تبويب تنتهي بعد 30 دقيقة من عدم النشاط. القياس منذ 13 ديسمبر 2026 والنقرات تشمل الفترات السابقة. زيارات ميتا تشمل الروابط المجانية والتكلفة تقديرية.","التقرير غير متوفر حاليا"]
};
type Row = { id: string; n: number };

export default async function Dashboard({params, searchParams}: {params: Promise<{lang: Lang}>; searchParams: Promise<{days?: string}>}) {
  const {lang} = await params;
  const t = labels[lang];
  const days = Number((await searchParams).days);
  const period = [1,7,30].includes(days) ? days : 7;
  const client = await supabaseServer();
  const {data: auth} = await client.auth.getUser();
  if (!auth.user) redirect(lp(lang,"/espace-para/connexion"));
  const {data: d,error} = await client.rpc("paramin_dashboard",{days:period});
  if (error?.code === "42501") notFound();
  if (error || !d) return <p role="alert">{t[22]}</p>;
  const lists: (Row[] | null)[] = [d.products,d.top,d.shops];
  return <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
    <h1 className="text-3xl font-bold">{t[0]}</h1>
    <nav className="flex gap-2">{[1,7,30].map((n,i)=><a key={n} href={"?days="+n} aria-current={period===n?"page":undefined} className={"rounded-full px-4 py-2 font-semibold "+(period===n?"bg-brand text-white":"bg-mist")}>{t[i+1]}</a>)}</nav>
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{[d.sessions,d.searches,d.added,d.basket,d.outbound,d.transfers,d.failed,d.clicks].map((n,i)=><div key={i} className="rounded-2xl border border-line p-4"><dt className="text-sm text-ink-soft">{t[i+4]}</dt><dd className="text-3xl font-bold">{n}</dd></div>)}</dl>
    <section className="rounded-2xl bg-brand-tint p-5"><h2 className="text-lg font-bold">{t[12]} · {d.meta}</h2><p>{t[13]} · {d.redirected} ({d.meta ? (100*d.redirected/d.meta).toFixed(1)+" %" : "—"})</p>
    <Spend key={period} count={d.redirected} label={t[14]} unit={t[15]} /></section>
    <div className="grid gap-4 md:grid-cols-3">{lists.map((rows,i)=><section key={i} className="rounded-2xl border border-line p-4"><h2 className="mb-3 font-bold">{t[16+i]}</h2>
    {rows?.map(r=>{const p=i===2?null:getProductById(r.id);return <div key={r.id} className="flex justify-between gap-3 border-t border-line py-3 text-sm">{p?<a href={lp(lang,"/produit/"+p.slug)}>{p.title}</a>:<span>{getShop(r.id)?.name??r.id}</span>}<strong>{r.n}</strong></div>})??t[19]}</section>)}</div>
    <p>{t[20]} · {d.bursts} / {d.clicks}</p><p className="text-sm text-ink-soft">{t[21]}</p>
  </main>;
}
