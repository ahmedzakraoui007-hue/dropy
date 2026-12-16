import { getShopSettings } from "@/lib/shop-settings";
import firstReport from "@/content/shipping-first.json";
import { shippingOf } from "@/lib/shipping";
import { assess } from "@/lib/quality";
import { redirect, notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import { getCatalog, getProductById, getShop } from "@/lib/catalog";
import { lp, type Lang } from "@/lib/site";
import { moderateFeedback } from "@/lib/feedback";
import AdminPanel from "@/components/AdminPanel";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Paramini Admin",
  robots: { index: false, follow: false },
};

type Row = { id: string; n: number; previous?: number; products?: number };

export default async function Dashboard({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ days?: string; section?: string }>;
}) {
  const { lang } = await params;
  const section = Number((await searchParams).section);
  const days = Number((await searchParams).days);
  const period = [1, 7, 30].includes(days) ? days : 7;
  const client = await supabaseServer();
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) redirect(lp(lang, "/espace-para/connexion"));
  const { data: d, error } = await client.rpc("paramin_channel_report", {
    days: period,
  });
  if (error?.code === "42501") notFound();
  if (error || !d)
    return (
      <p role="alert">
        {lang === "ar"
          ? "التقرير غير متوفر حاليا"
          : "Rapport temporairement indisponible"}
      </p>
    );
  const settings=await getShopSettings();
  const catalog = getCatalog();
  const cutoff = Date.now() - 72 * 3600000;
  const shops = new Map(
    catalog.shops.map((s) => [
      s.id,
      {
        id: s.id,
        name: s.name,
        n: 0,
        previous: 0,
        products: 0,
        offers: 0,
        stale: 0,
      },
    ]),
  );
  for (const row of d.shops ?? []) {
    const shop = shops.get(row.id);
    if (shop) Object.assign(shop, row);
    else
      shops.set(row.id, {
        ...row,
        name: getShop(row.id)?.name ?? row.id,
        offers: 0,
        stale: 0,
      });
  }
  const review: { name: string; href: string; volume: boolean }[] = [];
  let flags = 0;
  const now = Date.now();
  for (const product of catalog.products) {
    if (product.inStockCount >= 2) {
      const result = assess(product, settings, now);
      if (result.conflict || result.unusual) {
        flags++;
        if (review.length < 12)
          review.push({
            name: product.title,
            href: lp(lang, "/produit/" + product.slug),
            volume: result.conflict,
          });
      }
    }
    for (const offer of product.offers) {
      const shop = shops.get(offer.shop);
      if (!shop) continue;
      shop.offers++;
      if (!(Date.parse(offer.checkedAt ?? "") >= cutoff)) shop.stale++;
    }
  }
  const products = (rows: Row[] | null) =>
    (rows ?? []).map((row) => {
      const item = getProductById(row.id);
      return {
        ...row,
        name: item?.title ?? row.id,
        href: item ? lp(lang, "/produit/" + item.slug) : undefined,
      };
    });
  const {data: feedback} = await client.from("paramin_feedback").select("id,product,stars,reason,approved").order("approved").order("created_at",{ascending:false}).limit(60);
  const ar = lang==="ar";
  const reasons: Record<string,string> = ar ? {value:"الجودة والسعر",use:"الاستعمال",packaging:"التغليف",other:"دون تحديد"} : {value:"Qualité-prix",use:"Utilisation",packaging:"Emballage",other:"Sans précision"};
  const shippingReport=catalog.shippingReport ?? firstReport;
  const {data:cartTest}=await client.rpc("paramin_basket_test",{days:period});
  const {data:steps}=await client.rpc("paramin_steps",{days:period});
  const data = {
    steps,cartTest,
    shipping: {checked:shippingReport.checked, rows:shippingReport.rows.map(row=>({
      ...row, name:getShop(row.id)?.name ?? row.id, configured:shippingOf(row.id,settings[row.id])
    }))},
    ...d,
    flags,
    review,
    shops: [...shops.values()],
    top: products(d.top),
    products: products(d.products),
    catalog: catalog.products.length,
    updated: catalog.generatedAt,
  };
  return (
    <>
    <AdminPanel
      section={
        Number.isInteger(section) && section >= 0 && section < 6 ? section : 0
      }
      data={data}
      period={period}
      lang={lang}
      logout={logout}
    />
    <details className="mx-auto my-6 max-w-4xl p-4">
      <summary className="cursor-pointer font-semibold">{ar?"مراجعة التقييمات":"Modération des avis"} · {feedback?.filter(r=>!r.approved).length ?? "—"}</summary>
      {feedback?.map(r=><form action={moderateFeedback} key={r.id} className="flex flex-wrap items-center gap-3 border-b py-3 text-sm">
        <input type="hidden" name="id" value={r.id}/>
        <span className="flex-1">{getProductById(r.product)?.title ?? r.product} · {r.stars}/5 · {reasons[r.reason]}</span>
        {!r.approved && <button className="rounded-xl bg-brand p-3 text-white" name="action" value="approve">{ar?"نشر":"Publier"}</button>}
        <button className="p-3 underline" name="action" value="remove">{ar?"حذف":"Supprimer"}</button>
      </form>)}
    </details>
    </>
  );
}
