"use client";
import { useState, useEffect } from "react";
import PriceAlertForm, { type Labels } from "./PriceAlertForm";
import { Bookmark, Trash2 } from "lucide-react";
import Link from "next/link";
import { lp, type Lang } from "@/lib/site";
import { parseFavs, serializeFavs, type Fav } from "@/lib/fav";
import { watchSummary } from "@/lib/savings";
import { watchPrices } from "@/lib/watch-prices";

const key = "pm-watch-v1";
function read() {
  return parseFavs(localStorage.getItem(key)).slice(0, 24);
}
function write(items: Fav[]) {
  localStorage.setItem(key, serializeFavs(items));
}
export function WatchButton({
  id,
  price,
  lang,
}: {
  id: string;
  price: number | null;
  lang: Lang;
}) {
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");
  const ar = lang === "ar";
  useEffect(() => {
    try {
      setOn(read().some((f) => f.id === id));
    } catch {}
    setReady(true);
  }, [id]);
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <button
        type="button"
        disabled={!ready}
        aria-pressed={on}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 font-semibold text-brand-deep aria-pressed:bg-brand-tint"
        onClick={() => {
          try {
            const list = read(),
              exists = list.some((f) => f.id === id);
            if (!exists && list.length >= 24) {
              setError(
                ar ? "القائمة كاملة · 24" : "Liste pleine · 24 produits",
              );
              return;
            }
            write(
              exists
                ? list.filter((f) => f.id !== id)
                : [{ id, price }, ...list],
            );
            setOn(!exists);
            setError("");
          } catch {
            setError(ar ? "التخزين غير متاح" : "Stockage indisponible");
          }
        }}
      >
        <Bookmark
          className="size-4"
          fill={on ? "currentColor" : "none"}
          aria-hidden
        />
        {on
          ? ar
            ? "في المتابعة"
            : "Suivi activé"
          : ar
            ? "تابع السعر"
            : "Suivre le prix"}
      </button>
      {(on || error) && (
        <Link href={lp(lang, "/suivi")} className="py-2 underline">
          {ar ? "قائمتي" : "Ma liste"}
        </Link>
      )}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}

export function WatchList({ lang, labels }: { lang: Lang; labels?: Labels }) {
  const [rows, setRows] = useState<Awaited<
    ReturnType<typeof watchPrices>
  > | null>(null);
  const [error, setError] = useState(false);
  const ar = lang === "ar";
  const [returned,restock]=useState<string[]>([]);
  const [notify, setNotify] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    try {
      setSupported("Notification" in window && Notification.permission !== "denied" && !/Android|iPhone|iPad/i.test(navigator.userAgent));
      setNotify(localStorage.getItem("pm-notify") === "yes" && Notification.permission === "granted");
    } catch {}
  }, []);
  useEffect(() => {
    if (!notify || !rows?.length) return;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      try {
        const drops = rows.filter(r => r.now != null && (returned.includes(r.id) || r.was == null || r.now < r.was));
        const signature = drops.map(r => r.id + ":" + r.now).sort().join(",");
        if (!signature) {localStorage.removeItem("pm-notified");return;}
        if ( localStorage.getItem("pm-notified") === signature) return;
        new Notification(ar ? "مستجدات باراميني" : "Actualités de vos produits Paramini", {
          body: drops.length + (ar ? " منتجات بسعر أقل أو متوفّرة مجدداً" : " produit(s) en baisse ou de nouveau disponible(s)"), tag: "paramini-prices"
        });
        localStorage.setItem("pm-notified", signature);
      } catch { setSupported(false); }
    };
    check();
  }, [rows, notify, ar, returned]);
  const [retry, setRetry] = useState(0);
  const fmt = (n: number) =>
    n.toFixed(3).replace(".", ",") + (ar ? " د.ت" : " DT");
  useEffect(() => {
    let active = true;
    async function update() {
      try {
        const data = await watchPrices(serializeFavs(read()));
        if (active) {
          try{
            const unavailable=JSON.parse(localStorage.getItem("pm-unavailable")||"[]");
            restock(data.filter(x=>x.now!==null&&Array.isArray(unavailable)&&unavailable.includes(x.id)).map(x=>x.id));
            localStorage.setItem("pm-unavailable",JSON.stringify(data.filter(x=>x.now===null).map(x=>x.id)));
          }catch{}
          setRows(data);
        }
      } catch {
        if (active) setError(true);
      }
    }
    void update();
    return () => {
      active = false;
    };
  }, [retry]);
  if (error)
    return (
      <button
        onClick={() => {
          setError(false);
          setRetry((r) => r + 1);
        }}
        className="p-4 underline"
      >
        {ar ? "تعذّر التحميل. عاود" : "Chargement impossible · Réessayer"}
      </button>
    );
  if (!rows)
    return (
      <p role="status">{ar ? "نراجع الأسعار…" : "Vérification des prix…"}</p>
    );
  if (!rows.length)
    return (
      <div className="rounded-3xl bg-brand-tint p-6">
        <p>
          {ar
            ? "اضغط على «تابع السعر» في صفحة المنتج."
            : "Sur une fiche produit, touchez « Suivre le prix » pour le retrouver ici."}
        </p>
        <Link
          href={lp(lang, "/comparer")}
          className="mt-4 inline-block rounded-xl bg-brand px-4 py-3 font-semibold text-white"
        >
          {ar ? "قارن الأسعار" : "Comparer les prix"}
        </Link>
      </div>
    );
  const summary=watchSummary(rows);
  const amount=(n:number)=>n.toFixed(3).replace(".",",")+(ar?" د.ت":" DT");
  return (
    <>
    {summary.count>0 && <section className="my-5 rounded-3xl bg-brand-deep p-5 text-white">
      <h2 className="font-semibold">{ar?"التوفير الممكن":"Mes économies possibles"}</h2>
      <bdi className="mt-1 block text-3xl font-bold num">{amount(summary.lower)}</bdi>
      <p className="mt-2 text-sm">{ar?"عدد المنتجات التي انخفض سعرها":"Produits en baisse"} · {summary.count}</p>
      <p className="mt-1 text-sm">{ar?"قطعة واحدة من كل منتج انخفض سعره، دون التوصيل.":"Une unité de chaque produit en baisse depuis son ajout, hors livraison."}</p>
      {summary.higher>0 && <p className="mt-2 text-sm">{ar?"ارتفاع أسعار بقية المنتجات":"Hausses sur les autres produits"} · <bdi>+{amount(summary.higher)}</bdi></p>}
    </section>}
    {supported && <button type="button" className="my-2 block min-h-11 rounded-xl bg-brand-tint px-3 text-sm font-semibold text-brand-deep"
      aria-pressed={notify} onClick={async () => {
        try {
          if (!notify && await Notification.requestPermission() !== "granted") {
            setSupported(Notification.permission !== "denied");
            return;
          }
          localStorage.setItem("pm-notify", notify ? "no" : "yes");
          setNotify(!notify);
        } catch { setSupported(false); }
      }}>
      {notify ? (ar ? "إيقاف تنبيهات المتصفّح" : "Désactiver les notifications du navigateur") :
        (ar ? "نبّهني عند فتح القائمة إذا انخفض السعر أو عاد المنتج" : "Signaler les baisses à l’ouverture de ma liste et les retours en stock")}
    </button>}
    <ul className="divide-y divide-line">
      {rows.map((r) => {
        const delta =
          r.was != null && r.now != null
            ? Math.round((r.was - r.now) * 1000) / 1000
            : null;
        return (
          <li key={r.id} className="py-4">
            <div className="flex items-center gap-3">
            <Link
              href={lp(lang, r.slug ? "/produit/" + r.slug : "/comparer")}
              className="min-w-0 flex-1"
            >
              <h2 className="font-semibold" dir="auto">
                {r.title || (ar ? "منتج غير متاح" : "Produit indisponible")}
              </h2>
              <span className="mt-1 block text-brand-deep">
                {r.now == null
                  ? ar
                    ? "لا عرض حديث"
                    : "Aucune offre récente"
                  : fmt(r.now)}
              </span>
              {(r.was == null || returned.includes(r.id)) && r.now != null && (
                <span className="rounded-full bg-brand-tint px-2 py-1 text-xs font-semibold text-brand-deep">
                  {ar ? "رجع متوفّر" : "De nouveau disponible"}
                </span>
              )}
              {delta != null && (
                <span className="text-sm text-ink-soft">
                  {delta === 0
                    ? ar
                      ? "نفس السعر"
                      : "Prix inchangé"
                    : (delta > 0
                        ? ar
                          ? "نقص بـ "
                          : "Baisse de "
                        : ar
                          ? "زاد بـ "
                          : "Hausse de ") + fmt(Math.abs(delta))}
                </span>
              )}
            </Link>
            <button
              className="grid size-11 place-items-center rounded-full border border-line"
              aria-label={(ar ? "انزع " : "Retirer ") + (r.title || r.id)}
              onClick={() => {
                try {
                  write(read().filter((f) => f.id !== r.id));
                  setRows(rows.filter((f) => f.id !== r.id));
                } catch {
                  setError(true);
                }
              }}
            >
              <Trash2 className="size-4" />
            </button>
            </div>
            {labels && r.now != null && (
              <details className="mt-2 rounded-2xl bg-mist px-3">
                <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-deep">
                  {ar ? "تنبيه بانخفاض السعر عبر البريد" : "Recevoir une alerte par e-mail"}
                </summary>
                <div className="pb-3 [&>form]:mt-0 [&>form]:bg-paper">
                  <PriceAlertForm inline product={r.id} price={r.now} lang={lang} labels={labels} />
                </div>
              </details>
            )}
          </li>
        );
      })}
    </ul>
    </>
  );
}
