export function productTitle(name: string, price: string | null, ar: boolean) {
  if (ar) return `سعر ${name} في تونس${price ? ` من ${price} د.ت` : ""}`;
  const tail = price ? ` dès ${price} DT` : "";
  const full = `${name} : prix en Tunisie${tail}`;
  return full.length > 65 ? `Prix ${name} en Tunisie${tail}` : full;
}

export function brandTitle(name: string, v: { count: number; shops: number }, price: string | null, ar: boolean) {
  const place = /tunis|تونس/i.test(name) ? name : name + (ar ? " في تونس" : " Tunisie");
  if (v.count >= 3 && v.shops >= 2) return place + (ar ? ` | الأسعار لـ ${v.count} منتج` : ` | Prix de ${v.count} produits`) + (price ? (ar ? ` من ${price} د.ت` : ` dès ${price} DT`) : "");
  return place + (ar ? " | الأسعار" : " | Prix") + (price ? (ar ? ` من ${price} د.ت` : ` dès ${price} DT`) : "");
}

export function shopDescription(name: string, o: { products: number; others: number; fee: string | null; freeFrom: string | null; date: string }, ar: boolean) {
  const fee = o.fee ? (ar ? `التوصيل ${o.fee} د.ت` : `Livraison ${o.fee} DT`) : "";
  const free = o.freeFrom ? (ar ? `${fee ? "مجاني" : "التوصيل مجاني"} فوق ${o.freeFrom} د.ت` : `${fee ? "offerte" : "Livraison offerte"} à partir de ${o.freeFrom} DT`) : "";
  const ship = [fee, free].filter(Boolean).join(ar ? "، " : ", ");
  return ar
    ? `قارن أسعار ${o.products} منتج من ${name} مع ${o.others} متجر آخر في تونس. ${ship ? ship + ". " : ""}آخر تحديث ${o.date}.`
    : `Comparez les prix de ${o.products} produits ${name} avec ${o.others} autres parapharmacies en Tunisie. ${ship ? ship + ". " : ""}Relevé du ${o.date}.`;
}
