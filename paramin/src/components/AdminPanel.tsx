"use client";
import BusinessPlan from "./BusinessPlan";

import { useState } from "react";
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingBag,
  Target,
  Database,
  Download,
  RefreshCw,
  LogOut,
  ExternalLink,
  MousePointerClick,
  Users,
  ArrowUpRight,
  Search,
  ArrowDownUp,
} from "lucide-react";
import Logo from "./Logo";
import Spend from "./Spend";

type Row = {
  id: string;
  name: string;
  n: number;
  previous?: number;
  products?: number;
  offers?: number;
  stale?: number;
  href?: string;
};
type Point = { point: string; n: number; previous: number };
type Report = {
  cartTest?:{variant:string;seen:number;transfers:number}[];
  steps?:{name:string;reached:number;exits:number}[];
  flags: number;
  review: { name: string; href: string; volume: boolean }[];
  shipping?: {checked:string;rows:{id:string;name:string;state:string;fees:number[];thresholds:number[];sources:string[];checks:{url:string;status:number}[];configured:{fee:number|null;freeFrom:number|null}}[]};
  channels?: {
    meta: boolean;
    visits: number;
    viewed: number;
    searched: number;
    added: number;
    exits: number;
    compared: number;
    paid_sessions:number;
    paid_exits:number;
    a_seen: number;
    a_exits: number;
    b_seen: number;
    b_exits: number;
    expanded: number;
    shipping: number;
    compare_adds: number;
    compare_exits: number;
    first_compare: string | null;
  }[];
  series: Point[];
  shops: Row[];
  top: Row[];
  products: Row[];
  asof: string;
  updated: string;
  catalog: number;
  clicks: number;
  previous: number;
  sessions: number;
  added: number;
  basket: number;
  outbound: number;
  meta: number;
  redirected: number;
  searches: number;
  transfers: number;
  failed: number;
  bursts: number;
};
const card =
  "rounded-2xl border border-[#e1e8e7] bg-white p-5 shadow-[0_2px_4px_#132b2504]";
const control =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-medium hover:bg-emerald-50";
const icons = [LayoutDashboard, Store, Package, ShoppingBag, Target, Database];

export default function AdminPanel({
  data: d,
  period,
  lang,
  logout,
  section,
}: {
  data: Report;
  period: number;
  section: number;
  lang: "fr" | "ar";
  logout: (form: FormData) => Promise<void>;
}) {
  const ar = lang === "ar";
  const t = (fr: string, arabic: string) => (ar ? arabic : fr);
  const tabs = ar
    ? ["نظرة عامة", "المتاجر", "المنتجات", "السلّة", "حملات ميتا", "الكتالوج"]
    : [
        "Vue d’ensemble",
        "Boutiques",
        "Produits",
        "Panier",
        "Campagnes Meta",
        "Catalogue",
      ];
  const [rate, setRate] = useState("");
  const prospects = [
    ar?["المتجر","النقرات","العروض","التحليل","المرحلة","المتابعة","العرض السنوي بالدينار"]:["Boutique","Clics","Offres","Diagnostic","Étape","Relance","Devis annuel DT"],
    ...[...d.shops].sort((a,b)=>b.n-a.n).map(s=>[s.name,s.n,s.offers??"","https://paramini.tn"+(ar?"/ar":"")+"/ajouter-ma-para/diagnostic?shop="+encodeURIComponent(s.id),"","",""])
  ].map(row=>row.map(cell=>'"'+String(cell).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(";")).join("\r\n");
  const sessionsOut = d.channels?.reduce((sum, c) => sum + c.exits, 0) ?? 0;
  const [tab, setTab] = useState(section);
  const [query, setQuery] = useState("");
  const [views, setViews] = useState(false);
  const [ascending, setAscending] = useState(false);
  const [limit, setLimit] = useState(12);
  const [hover, setHover] = useState<number | null>(null);
  const [compare, setCompare] = useState(true);
  const locale = ar ? "ar-TN" : "fr-FR";
  const fmt = (n: number) => n.toLocaleString(locale);
  const date = (v: string) =>
    new Date(v).toLocaleString(locale, {
      timeZone: "Africa/Tunis",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  const pct = (n: number, total: number) =>
    total ? ((100 * n) / total).toFixed(1) + " %" : "—";
  const delta = (n: number, prev: number) =>
    prev ? (n > prev ? "+" : "") + pct(n - prev, prev) : "—";
  const metaCompare = d.channels?.find((c) => c.meta);
  const totalOffers = d.shops.reduce((sum, s) => sum + (s.offers ?? 0), 0);
  const stale = d.shops.reduce((sum, s) => sum + (s.stale ?? 0), 0);
  const shops = d.shops.filter((s) => s.n > 0).sort((a, b) => b.n - a.n);
  const max = Math.max(
    1,
    ...d.series.map((p) => Math.max(p.n, compare ? p.previous : 0)),
  );
  const selected = hover === null ? null : d.series[hover];
  const nav = (index: number) => {
    history.replaceState(
      history.state,
      "",
      "?days=" + period + "&section=" + index,
    );
    setTab(index);
    setQuery("");
    setAscending(false);
    setLimit(12);
    window.scrollTo(0, 0);
  };
  const rows = (tab === 2 ? (views ? d.products : d.top) : d.shops).filter(
    (r) => r.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const value = (r: Row) => (tab === 5 ? (r.stale ?? 0) : r.n);
  rows.sort((a, b) => (ascending ? 1 : -1) * (value(a) - value(b)));
  const clicks = t("Clics individuels", "النقرات الفردية");
  const previous = t("Période précédente", "الفترة السابقة");
  const current = t("Période sélectionnée", "الفترة المختارة");
  const empty = t(
    "Aucune donnée pour cette sélection",
    "لا بيانات لهذه الفترة",
  );
  const header =
    tab === 5
      ? [tabs[1], t("Offres", "العروض"), t("À vérifier", "للمراجعة")]
      : [
          tab === 2 ? tabs[2] : tabs[1],
          tab === 2 && views ? t("Sessions", "الجلسات") : clicks,
          ...(tab === 2 && views ? [] : [previous, t("Variation", "التغيّر")]),
        ];
  const cells = (r: Row) =>
    tab === 5
      ? [r.name, r.offers, r.stale]
      : [
          r.name,
          r.n,
          ...(tab === 2 && views
            ? []
            : [r.previous, delta(r.n, r.previous ?? 0)]),
        ];
  function download() {
    const lines = [header, ...rows.map(cells)].map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(v ?? "")
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(";"),
    );
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + lines.join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "paramini-" + tab + "-" + period + "j.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const metrics = [
    [clicks, fmt(d.clicks), delta(d.clicks, d.previous), MousePointerClick],
    [
      t("Boutiques visitées", "متاجر تمت زيارتها"),
      fmt(shops.length),
      t("Par lien individuel", "عبر رابط فردي"),
      Store,
    ],
    [
      t("Sessions", "الجلسات"),
      fmt(d.sessions),
      t("Par onglet", "حسب التبويب"),
      Users,
    ],
    [
      t("Sessions redirigées", "جلسات محوّلة"),
      fmt(d.outbound),
      pct(d.outbound, d.sessions),
      ArrowUpRight,
    ],
  ] as const;
  function ranking(title: string, list: Row[], index: number) {
    return (
      <section className={card}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">{title}</h2>
          <button className="text-sm text-brand" onClick={() => nav(index)}>
            {t("Tout voir", "عرض الكل")} ↗
          </button>
        </div>
        <p className="mb-4 text-xs text-ink-soft">{clicks}</p>
        {!list.length && empty}
        {list.slice(0, 5).map((r, i) => (
          <div key={r.id} className="mb-3 flex items-center gap-3 text-sm">
            <span className="text-xs text-slate-500">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate" title={r.name}>
                {r.name}
              </div>
              <div className="mt-1.5 h-1 rounded bg-mist">
                <div
                  className="h-full rounded bg-emerald-600"
                  style={{ width: (100 * r.n) / list[0].n + "%" }}
                />
              </div>
            </div>
            <strong>{fmt(r.n)}</strong>
          </div>
        ))}
      </section>
    );
  }
  const basket = [
    t("Recherches", "عمليات البحث"),
    t("Sessions avec ajout", "جلسات الإضافة"),
    t("Sessions avec panier ouvert", "جلسات فتح السلّة"),
    t("Transferts lancés", "نقل السلّة"),
    t("Transferts indisponibles", "تعذّر النقل"),
  ];
  return (
    <div className="min-h-screen bg-[#f4f7f6] text-[#19332e] lg:flex">
      <aside className="border-e border-line bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:p-6">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="rounded-md bg-brand-tint px-2 py-1 text-[10px] font-semibold text-brand">
            ADMIN
          </span>
        </div>
        <nav className="mt-5 flex gap-1 overflow-auto lg:mt-12 lg:flex-col">
          <a href={(ar?"/ar":"")+"/espace-para/statistiques/crm"} className="shrink-0 rounded-xl bg-brand-tint p-3 font-semibold text-brand-deep">{t("CRM et virements","العملاء والتحويلات")}</a>
          {tabs.map((label, i) => {
            const Icon = icons[i];
            return (
              <button
                key={label}
                aria-pressed={tab === i}
                onClick={() => nav(i)}
                className={
                  "flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium " +
                  (tab === i ? "bg-[#103f35] text-white" : "hover:bg-mist")
                }
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}
        </nav>
        <div className="mt-3 flex flex-wrap gap-4 text-sm lg:mt-auto lg:flex-col">
          <a href={ar ? "/ar" : "/"} className="flex items-center gap-2">
            <ExternalLink size={16} />
            {t("Voir le site", "عرض الموقع")}
          </a>
          <a
            href={
              (ar ? "" : "/ar") + "/espace-para/statistiques?days=" + period
            }
          >
            {t("العربية", "Français")}
          </a>
          <form action={logout}>
            <input type="hidden" name="lang" value={lang} />
            <button className="flex items-center gap-2">
              <LogOut size={16} />
              {t("Déconnexion", "خروج")}
            </button>
          </form>
        </div>
      </aside>
      <div className="mx-auto min-w-0 max-w-[1440px] flex-1 space-y-5 p-4 md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {tabs[tab]}
            </h1>
            <p className="mt-1 text-xs text-ink-soft">Tunis · {date(d.asof)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex rounded-xl border border-line bg-white p-1">
              {[1, 7, 30].map((n) => (
                <a
                  key={n}
                  href={"?days=" + n + "&section=" + tab}
                  className={
                    "rounded-lg px-3 py-2 text-sm " +
                    (period === n
                      ? "bg-brand-tint font-semibold text-brand-deep"
                      : "")
                  }
                >
                  {n === 1 ? t("24 h", "24 ساعة") : n + t(" jours", " يوم")}
                </a>
              ))}
            </div>
            <button
              className={control}
              onClick={() => location.reload()}
              aria-label={t("Actualiser", "تحديث")}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </header>
        {tab === 0 && (
          <>
            <section className={card}>
             <h2 className="font-semibold">{t("Test du panier · transferts lancés","تجربة السلّة · عمليات النقل")}</h2>
             <p className="my-2 text-sm">{t("Sessions terminées avec bouton visible. Un transfert ne confirme pas une vente.","جلسات انتهت بعد ظهور الزر. النقل لا يثبت الشراء.")}</p>
             {["A","B"].map(v=>{
               const r=d.cartTest?.find(x=>x.variant===v);
               return <p key={v} className="py-1">{v} · {v==="A"?t("Acheter chez","اشتر من"):t("Transférer mon panier chez","نقل السلّة إلى")} · <b dir="ltr">{r?r.transfers+" / "+r.seen+" · "+pct(r.transfers,r.seen):"—"}</b></p>
             })}
            </section>
            <BusinessPlan ar={ar} stores={d.shops.length}/>
            {d.steps?.length ? <section className={card}>
             <h2 className="font-semibold">{t("Parcours sans clic marchand","مسارات دون نقرة نحو المتجر")}</h2>
             <p className="my-2 text-sm">{t("Sessions inactives depuis 30 min sans clic marchand après chaque étape. Les groupes peuvent se recouper.","جلسات غير نشطة منذ 30 دقيقة دون انتقال للمتجر بعد كل مرحلة. قد تتداخل المجموعات.")}</p>
             {Object.entries({search:t("Recherche","البحث"),view:t("Fiche produit","صفحة المنتج"),compare:t("Comparateur","المقارنة"),add:t("Ajout","الإضافة"),basket:t("Panier","السلّة")}).map(([k,label])=>{
               const s=d.steps?.find(x=>x.name===k);
               if(!s)return null;
               const lost=s.reached-s.exits;
               return <div key={k} className="my-3 text-sm"><div className="flex justify-between gap-2"><span>{label}</span><b dir="ltr">{lost} / {s.reached} · {pct(lost,s.reached)}</b></div><div className="mt-1 h-2 rounded-full bg-mist"><div className="h-full rounded-full bg-deal" style={{width:pct(lost,s.reached).replace(" ","")}}/></div></div>
             })}
            </section>:null}
            <section className={card}>
              <h2 className="font-semibold">
                {t("Priorités du jour", "أولويات اليوم")}
              </h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {(
                  [
                    [
                      5,
                      t("Offres à actualiser", "عروض تحتاج تحديث"),
                      fmt(stale) + " / " + fmt(totalOffers),
                    ],
                    [
                      5,
                      t("Fiches à vérifier", "منتجات للمراجعة"),
                      fmt(d.flags),
                    ],
                    [
                      3,
                      t(
                        "Échecs de transfert sur la période",
                        "تحويلات فاشلة خلال الفترة",
                      ),
                      fmt(d.failed),
                    ],
                  ] as const
                ).map(([i, name, n]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => nav(i)}
                    className="rounded-xl bg-mist p-3 text-start hover:bg-brand-tint"
                  >
                    <span className="block text-xs text-ink-soft">
                      {name} ↗
                    </span>
                    <strong className="mt-1 block text-lg">
                      <bdi>{n}</bdi>
                    </strong>
                  </button>
                ))}
              </div>
            </section>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {metrics.map(([label, n, sub, Icon], i) => (
                <section key={label} className={card + " !p-4"}>
                  <div className="flex items-center justify-between gap-1 text-sm">
                    <span>{label}</span>
                    <Icon size={18} className="shrink-0 text-brand" />
                  </div>
                  <p className="my-2 text-3xl font-semibold">{n}</p>
                  <p className="text-xs text-ink-soft">
                    {sub}{" "}
                    {i === 0 && t("vs période précédente", "مقارنة بالسابق")}
                  </p>
                </section>
              ))}
            </div>
            <section className={card}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">
                  {t("Évolution des clics", "تطوّر النقرات")}
                </h2>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-emerald-700"
                    checked={compare}
                    onChange={(e) => setCompare(e.target.checked)}
                  />
                  {previous}
                </label>
              </div>
              <p className="my-3 min-h-6 text-sm">
                {selected ? date(selected.point) : current} ·{" "}
                <strong className="text-brand">
                  {selected?.n ?? d.clicks}
                </strong>{" "}
                {compare && (
                  <span className="text-slate-500">
                    {" "}
                    / {selected?.previous ?? d.previous}
                  </span>
                )}
              </p>
              <div
                dir="ltr"
                className="flex h-56 items-end gap-1 border-b border-line bg-[linear-gradient(to_top,#edf0ef_1px,transparent_1px)] bg-[size:100%_25%]"
                onMouseLeave={() => setHover(null)}
              >
                {d.series.map((p, i) => (
                  <button
                    key={p.point}
                    onFocus={() => setHover(i)}
                    onMouseEnter={() => setHover(i)}
                    onClick={() => setHover(i)}
                    aria-label={
                      date(p.point) + " · " + p.n + " / " + p.previous
                    }
                    className="flex h-full min-w-0 flex-1 items-end justify-center gap-px hover:bg-emerald-50"
                  >
                    <span
                      style={{ height: (100 * p.n) / max + "%" }}
                      className="w-2/5 max-w-10 rounded-t bg-emerald-700"
                    />
                    {compare && (
                      <span
                        className="w-2/5 max-w-10 rounded-t bg-slate-300"
                        style={{ height: (100 * p.previous) / max + "%" }}
                      />
                    )}
                  </button>
                ))}
              </div>
              <div
                dir="ltr"
                className="mt-2 flex justify-between text-xs text-ink-soft"
              >
                {[0, Math.floor(d.series.length / 2), d.series.length - 1].map(
                  (i) => (
                    <span key={i}>{date(d.series[i].point)}</span>
                  ),
                )}
              </div>
            </section>
            <div className="grid gap-4 xl:grid-cols-2">
              {ranking(tabs[1], shops, 1)}
              {ranking(tabs[2], d.top, 2)}
            </div>
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
              {fmt(d.bursts)} / {fmt(d.clicks)} ·{" "}
              {t(
                "Clics vers au moins cinq boutiques pour un même produit dans la même minute. Inclus dans le total.",
                "نقرات على خمسة متاجر أو أكثر لنفس المنتج في نفس الدقيقة. محسوبة في المجموع.",
              )}
            </p>
          </>
        )}
        {tab === 3 && (
          <section className={card}>
            <h2 className="font-semibold">
              {t("Activité du panier", "نشاط السلّة")}
            </h2>
            {[d.searches, d.added, d.basket, d.transfers, d.failed].map(
              (n, i) => (
                <div
                  key={i}
                  className="flex justify-between border-b border-line py-5"
                >
                  <span>{basket[i]}</span>
                  <strong>{fmt(n)}</strong>
                </div>
              ),
            )}
            <p className="mt-4 text-sm">
              {t(
                "Les transferts indiquent un départ vers le marchand. Seul le marchand confirme la vente.",
                "نقل السلّة يعني الانتقال إلى المتجر. البائع وحده يؤكد البيع.",
              )}
            </p>
          </section>
        )}
        {tab === 4 && (
          <section className={card}>
            <h2 className="font-semibold">
              {t("Meta · Comparateur", "ميتا · مقارنة الأسعار")}
            </h2>
            {metaCompare?.compared ? (
              <>
                <p className="mt-2 text-sm text-ink-soft">
                  {fmt(metaCompare.compared)}{" "}
                  {t(
                    "sessions avec ouverture du comparateur",
                    "جلسات فتحت المقارنة",
                  )}
                  {metaCompare.first_compare &&
                    " · " +
                      t("Depuis le ", "منذ ") +
                      date(metaCompare.first_compare)}
                </p>
                <div className="mt-4 space-y-4">
                  {(
                    [
                      [
                        t("Détail des offres", "تفاصيل العروض"),
                        metaCompare.expanded,
                      ],
                      [
                        t("Prix avec livraison", "السعر بالتوصيل"),
                        metaCompare.shipping,
                      ],
                      [
                        t("Ajout au panier", "إضافة للسلّة"),
                        metaCompare.compare_adds,
                      ],
                      [
                        t("Départ vers une boutique", "الانتقال إلى متجر"),
                        metaCompare.compare_exits,
                      ],
                    ] as const
                  ).map(([name, n]) => (
                    <div key={name}>
                      <div className="flex justify-between gap-2 text-sm">
                        <span>{name}</span>
                        <strong>
                          <bdi>
                            {fmt(n)} · {pct(n, metaCompare.compared)}
                          </bdi>
                        </strong>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-mist">
                        <div
                          className="h-full rounded-full bg-brand"
                          style={{
                            width: (100 * n) / metaCompare.compared + "%",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-ink-soft">
                  {t(
                    "Chaque action compte une fois par session après ouverture, même sur une autre page. Une redirection ne confirme pas un achat.",
                    "كل إجراء يُحسب مرة واحدة في الجلسة بعد فتح المقارنة حتى في صفحة أخرى. الانتقال لا يؤكّد الشراء.",
                  )}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-ink-soft">
                {t(
                  "Aucune ouverture du comparateur mesurée pour Meta sur cette période.",
                  "لم نسجّل فتح المقارنة من ميتا في هذه الفترة.",
                )}
              </p>
            )}
          </section>
        )}
        {tab === 4 && metaCompare && (
          <section className={card}>
            <h2 className="font-semibold">
              {t("Meta · Test du bouton marchand", "ميتا · اختبار زر المتجر")}
            </h2>
            {(
              [
                [
                  "A",
                  t("Voir l’offre", "شوف العرض"),
                  metaCompare.a_seen,
                  metaCompare.a_exits,
                ],
                [
                  "B",
                  t("Aller au site", "امشي للموقع"),
                  metaCompare.b_seen,
                  metaCompare.b_exits,
                ],
              ] as const
            ).map(([id, name, n, out]) => (
              <div
                key={id}
                className="mt-3 flex flex-wrap justify-between gap-2 rounded-xl bg-mist p-3 text-sm"
              >
                <span>
                  {id} · {name}
                </span>
                <strong>
                  <bdi>
                    {out ?? 0} / {n ?? 0} · {pct(out, n)}
                  </bdi>
                </strong>
              </div>
            ))}
            <p className="mt-3 text-xs text-ink-soft">
              {t(
                "Sessions redirigées après affichage de chaque version, tous liens marchands confondus. Répartition aléatoire par session.",
                "الجلسات التي انتقلت إلى متجر بعد عرض كل نسخة، عبر جميع الروابط. توزيع عشوائي حسب الجلسة.",
              )}
            </p>
          </section>
        )}
        {tab === 4 && d.channels && (
          <section className={card}>
            <h2 className="font-semibold">
              {t("Parcours par source · sessions", "الجلسات حسب المصدر")}
            </h2>
            <div className="mt-3 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    {[
                      t("Source", "المصدر"),
                      t("Visites", "الزيارات"),
                      t("Recherche", "بحث"),
                      t("Fiche produit", "منتج"),
                      t("Ajout", "إضافة"),
                      t("Comparateur sans sortie ultérieure", "مقارنة دون انتقال لاحق"),
                      t("Sortie boutique", "انتقال للمتجر"),
                      "%",
                    ].map((h) => (
                      <th key={h} className="whitespace-nowrap p-3 text-start">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {d.channels.map((c) => (
                    <tr key={String(c.meta)} className="border-t border-line">
                      {[
                        c.meta ? "Meta" : t("Autres", "أخرى"),
                        c.visits,
                        c.searched,
                        c.viewed,
                        c.added,
                        Math.max(0, c.compared - c.compare_exits),
                        c.exits,
                        pct(c.exits, c.visits),
                      ].map((n, i) => (
                        <td key={i} className="p-3">
                          {n}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {tab === 4 && (
          <section className={card}>
            <h2 className="font-semibold">Facebook & Instagram</h2>
            <p className="my-4 text-4xl font-semibold text-brand">
              {pct(d.redirected, d.meta)}
            </p>
            <p>
              {d.redirected} / {d.meta} ·{" "}
              {t("Sessions Meta avec redirection", "جلسات ميتا المحوّلة")}
            </p>
            <div className="mt-4 rounded-xl bg-mist p-3 text-sm">
              <p>{t("Trafic identifié comme payant","زيارات مدفوعة محدّدة")} · <bdi>{metaCompare?.paid_exits??0} / {metaCompare?.paid_sessions??0}</bdi> {t("sessions redirigées","جلسات محوّلة")}</p>
              <p className="mt-1">{t("Autres sessions Meta ou origine non précisée","جلسات ميتا أخرى أو غير مصنّفة")} · {Math.max(0,d.meta-(metaCompare?.paid_sessions??0))}</p>
            </div>
            <Spend
              key={period}
              count={metaCompare?.paid_exits??0}
              label={t("Dépense sur la période ($)", "تكلفة الفترة ($)")}
              unit={t(
                "Coût estimé par session redirigée",
                "الكلفة المقدّرة لكل جلسة محوّلة",
              )}
            />
            <p className="mt-5 text-sm text-ink-soft">
              {t(
                "Le coût utilise uniquement les redirections des liens Meta marqués payants (par exemple utm_medium=paid_social). Un lien sans marquage peut aussi être publicitaire. La dépense reste dans cette page.",
                "نحسب الكلفة فقط للتحويلات من روابط ميتا الموسومة كمدفوعة مثل utm_medium=paid_social. قد تكون بعض الروابط الأخرى إعلانات أيضا. المبلغ يبقى هنا.",
              )}
            </p>
          </section>
        )}
        {tab===1 && <a className="inline-block rounded-xl bg-brand px-4 py-3 font-semibold text-white" download={"paramini-prospects-"+period+"j.csv"} href={"data:text/csv;charset=utf-8,%EF%BB%BF"+encodeURIComponent(prospects)}>{t("Exporter le suivi commercial · CSV","تحميل جدول المتابعة التجارية · CSV")}</a>}
        {tab === 1 && d.shipping && (
          <details className={card}>
            <summary className="cursor-pointer font-semibold">{t("Livraison","التوصيل")} · {d.shipping.rows.length} · {d.shipping.checked.slice(0,10)}</summary>
            <p className="my-2 text-sm">{t("Tarifs relevés à vérifier avant utilisation. Montants en DT.","الأسعار بالدينار للمراجعة قبل اعتمادها.")}</p>
            <div className="overflow-auto">
              <table className="w-full whitespace-nowrap text-start text-sm">
                <thead><tr>{[t("Boutique","المتجر"), t("Tarif actuel","المعتمد"),t("Tarif détecté","المرصود"),t("Seuil actuel","الحد الحالي"),t("Seuil détecté","الحد المرصود"),t("Contrôle","المراجعة")].map(h=><th className="p-2 text-start" key={h}>{h}</th>)}</tr></thead>
                <tbody>{d.shipping.rows.map(row=>{
                  const states:Record<string,string>={candidate:t("Tarif repéré","سعر مرصود"),regional:t("Variable","متغيّر"),conflict:t("Contradiction","تضارب"),threshold:t("Seuil seul","حدّ فقط"),checkout:t("Au panier","في السلة"),unknown:t("Non publié ou non trouvé","غير متوفر"),unavailable:t("Accès impossible","تعذّر الوصول")};
                  const url=row.sources[0] ?? row.checks[0]?.url;
                  return <tr key={row.id} className="border-t">
                    <td className="p-2"><a className="underline" href={url} target="_blank" rel="noopener noreferrer">{row.name}</a></td>
                    <td>{row.configured.fee ?? "—"}</td><td>{row.fees.join(" / ") || "—"}</td>
                    <td>{row.configured.freeFrom ?? "—"}</td><td>{row.thresholds.join(" / ") || "—"}</td>
                    <td>{states[row.state]}</td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          </details>
        )}
        {tab === 1 && d.channels && (
          <section className={card}>
            <h2 className="font-semibold">{t("Simulation sans facturation", "محاكاة دون فوترة")}</h2>
            <p className="my-2 text-sm">{sessionsOut} {t("sessions avec une redirection, une seule fois par session tous partenaires confondus.", "جلسات تحوّلت للمتاجر، مرّة واحدة لكل جلسة مهما كان عدد المتاجر.")}</p>
            <label className="text-sm">{t("Tarif hypothétique en DT par session", "سعر افتراضي بالدينار لكل جلسة")}
              <input className="mx-2 my-1 w-28 rounded-lg border border-line p-2" inputMode="decimal" value={rate} onChange={e=>setRate(e.target.value)} />
            </label>
            <output className="font-bold text-brand-deep">{/^\d{1,4}([.,]\d{1,3})?$/.test(rate) ? (sessionsOut * Number(rate.replace(",", "."))).toFixed(3) + " DT" : "—"}</output>
          </section>
        )}
        {[1, 2, 5].includes(tab) && (
          <>
            {tab === 5 && d.flags > 0 && (
              <section className={card}>
                <h2 className="font-semibold">
                  {t("Fiches à vérifier", "منتجات للمراجعة")} · {fmt(d.flags)}
                </h2>
                <p className="my-2 text-xs text-ink-soft">
                  {t(
                    "Exemples à contrôler. Le prix minimal est inférieur à 40 % de la médiane observée, ou les offres présentent des volumes différents ou un vendeur en double.",
                    "أمثلة للمراجعة. السعر الأدنى أقل من 40٪ من السعر الوسيط أو يوجد اختلاف في الحجم أو تكرار المتجر.",
                  )}
                </p>
                {d.review.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between gap-3 border-t border-line py-3 text-sm hover:text-brand"
                  >
                    <span dir="auto">{item.name}</span>
                    <span className="shrink-0 text-deal">
                      {item.volume
                        ? t("Volume ou doublon", "حجم أو تكرار")
                        : t("Prix atypique", "سعر غير عادي")}
                    </span>
                  </a>
                ))}
              </section>
            )}
            {tab === 5 && (
              <div className={card}>
                <h2 className="text-lg font-semibold">
                  {fmt(d.catalog)} {t("produits", "منتج")} · {fmt(totalOffers)}{" "}
                  {t("offres", "عرض")}
                </h2>
                <p className="my-2">
                  {t("Catalogue du", "تحديث")} {date(d.updated)} · {fmt(stale)}{" "}
                  {t(
                    "offres de plus de 72 h ou sans date",
                    "عرض أقدم من 72 ساعة أو بدون تاريخ",
                  )}
                </p>
                <div className="h-2 overflow-hidden rounded bg-amber-300">
                  <div
                    className="h-full bg-brand"
                    style={{
                      width: 100 * (1 - stale / Math.max(1, totalOffers)) + "%",
                    }}
                  />
                </div>
              </div>
            )}
            <section className={card}>
              {tab === 2 && (
                <div className="mb-4 flex flex-wrap gap-2">
                  {[clicks, t("Sessions avec vue", "جلسات المشاهدة")].map(
                    (label, i) => (
                      <button
                        key={i}
                        className={
                          control +
                          (views === Boolean(i) ? " !bg-brand-tint" : "")
                        }
                        onClick={() => setViews(Boolean(i))}
                      >
                        {label}
                      </button>
                    ),
                  )}
                  <span className="self-center text-xs">Top 200</span>
                </div>
              )}
              <div className="flex flex-wrap justify-between gap-3">
                <label className={control + " min-w-0"}>
                  <Search size={16} />
                  <input
                    className="min-w-0 max-w-full"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("Rechercher…", "بحث…")}
                  />
                </label>
                <button className={control} onClick={download}>
                  <Download size={16} />
                  CSV
                </button>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-start text-sm">
                  <thead>
                    <tr>
                      {header.map((title, i) => (
                        <th
                          key={i}
                          className="bg-mist px-3 py-4 text-start font-medium"
                        >
                          {i === (tab === 5 ? 2 : 1) ? (
                            <button
                              onClick={() => setAscending(!ascending)}
                              className="flex items-center gap-2"
                            >
                              {title}
                              <ArrowDownUp size={14} />
                            </button>
                          ) : (
                            title
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, limit).map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-line hover:bg-mist"
                      >
                        {cells(row).map((v, i) => (
                          <td
                            key={i}
                            className={
                              "p-3 " +
                              (i === 0
                                ? "min-w-40"
                                : "whitespace-nowrap tabular-nums")
                            }
                          >
                            {i === 0 && row.href ? (
                              <a
                                className="text-brand hover:underline"
                                href={row.href}
                              >
                                {v}
                              </a>
                            ) : (
                              v
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!rows.length && <p className="p-6 text-center">{empty}</p>}
              {limit < rows.length && (
                <button
                  onClick={() => setLimit(limit + 20)}
                  className={control + " mt-4"}
                >
                  {t("Afficher plus", "عرض المزيد")} · {rows.length - limit}
                </button>
              )}
            </section>
          </>
        )}
        <footer className="text-xs leading-5 text-ink-soft">
          {t(
            "Sessions par onglet depuis le 13 décembre 2026 · expiration après 30 min d’inactivité. Les clics individuels incluent l’historique. Les périodes sont glissantes et le catalogue présente le dernier relevé.",
            "جلسات لكل تبويب منذ 13 ديسمبر 2026 تنتهي بعد 30 دقيقة من الخمول. النقرات تشمل السجل السابق. الفترات متحركة والكتالوج يعرض آخر تحديث.",
          )}
        </footer>
      </div>
    </div>
  );
}
