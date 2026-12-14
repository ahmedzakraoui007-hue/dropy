"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Share2, Tag, Truck } from "lucide-react";
import { lp, type Lang } from "@/lib/site";
import { journey } from "@/lib/journey";
import FavButton from "./FavButton";
import ProductImage from "./ProductImage";

type Offer = {
  shop: string;
  name: string;
  price: number;
  total: number | null;
  checked?: string;
};
type Item = {
  id: string;
  slug: string;
  title: string;
  images: string[];
  offers: Offer[];
};

const limits = [30, 50, 80, 100, 150];

export default function CompareOffers({
  category,
  items,
  lang,
  add,
  remove,
}: {
  category?: string;
  items: Item[];
  lang: Lang;
  add: string;
  remove: string;
}) {
  const [variant, setVariant] = useState<"a" | "b" | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const limit = Number(query.get("budget"));
    if (limits.includes(limit)) setBudget(limit);
    setShipping(query.get("livraison") === "1");
    setReady(true);
    setVariant(journey("compare") ?? null);
  }, []);
  useEffect(() => {
    if (variant) journey("cta_" + variant);
  }, [variant]);
  const [shipping, setShipping] = useState(false);
  const [budget, setBudget] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [opened, setOpened] = useState("");
  const ar = lang === "ar";
  const t = (fr: string, arabic: string) => (ar ? arabic : fr);
  const visible = budget ? items.map(item => ({
    ...item,
    offers: item.offers.filter(o => {
      const amount = shipping ? o.total : o.price;
      return amount != null && amount <= budget;
    })
  })).filter(item => item.offers.length) : items;

  function selection(clean: boolean, limit: number, mode: boolean) {
    const url = new URL(clean ? location.pathname : location.href, location.origin);
    if (limit) url.searchParams.set("budget", String(limit));
    else url.searchParams.delete("budget");
    if (mode) url.searchParams.set("livraison", "1");
    else url.searchParams.delete("livraison");
    return url.href;
  }

  function update(limit: number, mode: boolean) {
    setBudget(limit);
    setShipping(mode);
    setOpened("");
    setFeedback("");
    history.replaceState(null, "", selection(false, limit, mode));
  }

  async function share() {
    const url = selection(true, budget, shipping);
    try {
      if (navigator.share) return await navigator.share({url});
      await navigator.clipboard.writeText(url);
      setFeedback(t("Lien copié", "تم نسخ الرابط"));
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setFeedback(url);
    }
  }

  const money = (n: number) =>
    n.toFixed(3).replace(".", ",") + t(" DT", " د.ت");
  return (
    <>
      <div
        aria-busy={!ready}
        className="mb-4 grid aria-busy:opacity-60 grid-cols-2 rounded-2xl bg-mist p-1 text-sm font-semibold"
      >
        {[false, true].map((mode) => {
          const Icon = mode ? Truck : Tag;
          return (
            <button
              type="button"
              disabled={!ready}
              key={String(mode)}
              aria-pressed={shipping === mode}
              onClick={() => {
                if (mode && !shipping) journey("shipping");
                update(budget, mode);
              }}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-ink-soft aria-pressed:bg-paper aria-pressed:text-brand-deep aria-pressed:shadow-sm"
            >
              <Icon className="size-4" aria-hidden />
              {mode
                ? t("Avec livraison", "مع التوصيل")
                : t("Prix du produit", "سعر المنتج")}
            </button>
          );
        })}
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
        <select aria-label={t("Budget par produit", "ميزانية المنتج")} disabled={!ready}
          className="min-h-11 rounded-xl border border-line bg-paper px-3 text-ink"
          value={budget} onChange={e => update(Number(e.target.value), shipping)}>
          <option value={0}>{t("Tous les prix", "كل الأسعار")}</option>
          {limits.map(n => <option key={n} value={n}>{t("Jusqu’à " + n + " DT", "حتى " + n + " د.ت")}</option>)}
        </select>
        <button type="button" disabled={!ready} onClick={share}
          className="flex min-h-11 items-center gap-2 rounded-xl px-2 text-brand-deep hover:bg-mist">
          <Share2 aria-hidden className="size-4"/>{t("Partager", "مشاركة")}
        </button>
      </div>
      <p role="status" className="break-all text-sm text-brand-deep">{feedback}</p>
      {shipping && (
        <p role="status" className="mb-3 text-sm text-ink-soft">
          {t(
            "Pour un article, selon les frais connus. Vérifiez le total chez le vendeur.",
            "لمنتج واحد حسب مصاريف التوصيل المعروفة. تثبّت من المجموع عند البائع.",
          )}
        </p>
      )}
      {budget > 0 && category && (
        <Link prefetch={false}
          href={lp(lang, "/categorie/" + category) + "?stock=1&max=" + budget}
          className="mb-4 flex min-h-11 items-center justify-center rounded-xl bg-brand-tint px-3 py-2 text-center text-sm font-semibold text-brand-deep">
          {t("Toute la catégorie jusqu’à " + budget + " DT hors livraison", "كل الفئة حتى " + budget + " د.ت دون التوصيل")}
        </Link>
      )}
      {!visible.length && (
        <div className="rounded-2xl bg-mist p-5 text-center">
          <p>{t("Aucune offre de cette sélection dans ce budget.", "لا يوجد عرض من هذه المجموعة ضمن الميزانية.")}</p>
          <button type="button" className="min-h-11 font-semibold text-brand-deep underline" onClick={() => update(0, shipping)}>
            {t("Voir tous les prix", "عرض كل الأسعار")}
          </button>
        </div>
      )}
      <ul className="grid items-start gap-4 md:grid-cols-2">
        {visible.map((p, i) => {
          const known = shipping
            ? p.offers
                .filter((o) => o.total != null)
                .sort((a, b) => a.total! - b.total!)
            : p.offers;
          const delivered = shipping && known.length > 0;
          const list = known.length ? known : p.offers;
          const best = list[0];
          const price = (o: Offer) => (delivered ? o.total! : o.price);
          const href = lp(lang, "/produit/" + p.slug);
          const out = (o: Offer) => "/go/" + p.id + "/" + o.shop;
          const open = opened === p.id;
          return (
            <li
              key={p.id}
              className="rounded-3xl border border-line bg-paper p-3.5 shadow-[0_4px_18px_rgba(17,65,42,0.06)]"
            >
              <div className="flex items-start gap-2">
                <Link
                  prefetch={false}
                  href={href}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <div className="size-[84px] shrink-0 rounded-2xl bg-white p-1 ring-1 ring-line/60 sm:size-24">
                    <ProductImage
                      images={p.images}
                      alt=""
                      lazy={i >= 2}
                      priority={i < 2}
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2
                      dir="auto"
                      className="break-words text-[15px] font-semibold leading-5"
                    >
                      {p.title}
                    </h2>
                    <strong className="mt-1 block text-xl font-bold tracking-tight text-brand-deep">
                      <bdi>{money(price(best))}</bdi>
                    </strong>
                    <span className="block text-xs font-medium text-ink-soft">
                      {best.name}
                    </span>
                    <span className="mt-1 block text-xs text-ink-soft">
                      {delivered
                        ? t("Livraison incluse", "التوصيل مشمول")
                        : best.total == null
                          ? shipping
                            ? t(
                                "Hors livraison · frais inconnus",
                                "دون التوصيل · المصاريف غير معروفة",
                              )
                            : t("Livraison à confirmer", "التوصيل غير مؤكّد")
                          : money(best.total) + t(" livré", " بالتوصيل")}
                    </span>
                  </div>
                </Link>
                <FavButton
                  disabled={!ready}
                  id={p.id}
                  price={p.offers[0].price}
                  add={add}
                  remove={remove}
                  className="shrink-0"
                />
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2 text-sm font-semibold">
                <button
                  type="button"
                  disabled={!ready}
                  aria-expanded={open}
                  aria-controls={"shops-" + p.id}
                  onClick={() => {
                    if (!open) journey("expand", p.id);
                    setOpened(open ? "" : p.id);
                  }}
                  className="flex min-h-11 items-center justify-center gap-1 rounded-xl bg-brand-tint text-brand-deep"
                >
                  {open
                    ? t("Réduire", "إغلاق")
                    : t("Comparer", "قارن") + " (" + list.length + ")"}
                  <ChevronDown
                    aria-hidden
                    className={"size-4 " + (open ? "rotate-180" : "")}
                  />
                </button>
                <a
                  href={out(best)}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  aria-label={
                    (variant === "b"
                      ? t("Aller au site de ", "امشي لموقع ")
                      : t("Voir l’offre chez ", "شوف العرض في ")) +
                    best.name +
                    " · " +
                    p.title
                  }
                  className="flex min-h-11 items-center justify-center gap-1 rounded-xl bg-brand text-white hover:bg-brand-deep"
                >
                  {variant === "b"
                    ? t("Aller au site", "امشي للموقع")
                    : t("Voir l’offre", "شوف العرض")}
                  <ArrowUpRight
                    className="size-4 rtl:-scale-x-100"
                    aria-hidden
                  />
                </a>
              </div>
              <div
                id={"shops-" + p.id}
                hidden={!open}
                className="mt-3 border-t border-line"
              >
                {best.checked && (
                  <p className="pt-3 text-xs text-ink-soft">
                    {t("Offre en tête relevée le ", "تاريخ رصد العرض الأول ")}
                    <bdi>{best.checked}</bdi>
                  </p>
                )}
                {list.slice(0, 4).map((o) => (
                  <a
                    key={o.shop}
                    href={out(o)}
                    target="_blank"
                    rel="nofollow sponsored noopener"
                    className="flex min-h-12 items-center gap-2 border-b border-line py-2 text-sm hover:text-brand"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{o.name}</span>
                      <span className="block text-xs text-ink-soft">
                        {o.total == null ? (
                          t("Livraison à confirmer", "التوصيل غير مؤكّد")
                        ) : o.total === o.price ? (
                          t("Livraison gratuite", "توصيل مجاني")
                        ) : delivered ? (
                          <bdi>
                            {money(o.price)} + {money(o.total - o.price)}
                          </bdi>
                        ) : (
                          <bdi>
                            {money(o.total)} {t("livré", "بالتوصيل")}
                          </bdi>
                        )}
                      </span>
                    </span>
                    <bdi className="font-semibold">{money(price(o))}</bdi>
                    <ArrowUpRight
                      className="size-4 rtl:-scale-x-100"
                      aria-hidden
                    />
                  </a>
                ))}
                <Link
                  prefetch={false}
                  href={href}
                  className="block pt-3 text-center text-sm font-semibold text-brand underline"
                >
                  {t("Fiche et toutes les offres", "التفاصيل والعروض الكل")}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
