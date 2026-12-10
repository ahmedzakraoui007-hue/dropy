import type { Product } from "./catalog";

export function validGtin(code: string | null) {
  if (!code || !/^(?:[0-9]{8}|[0-9]{12,14})$/.test(code) || /^0+$/.test(code)) return false;
  const sum = [...code].reverse().reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
  return sum % 10 === 0;
}

export function marketLeaders(products: Product[], now: number) {
  const rows = new Map<string, { shop: string; wins: number; compared: number }>();
  const cutoff = now - 72 * 3600000;
  for (const product of products) {
    const best = new Map<string, number>();
    for (const offer of product.offers) {
      const time = Date.parse(offer.checkedAt ?? "");
      if (offer.inStock && time >= cutoff && time <= now && offer.price > 0 && offer.price < (best.get(offer.shop) ?? Infinity)) best.set(offer.shop, offer.price);
    }
    const offers = Array.from(best, ([shop, price]) => ({ shop, price }));
    if (offers.length < 2) continue;
    const minimum = Math.min(...offers.map(o => o.price));
    for (const offer of offers) {
      const row = rows.get(offer.shop) ?? { shop: offer.shop, wins: 0, compared: 0 };
      row.compared++;
      if (offer.price === minimum) row.wins++;
      rows.set(offer.shop, row);
    }
  }
  return [...rows.values()].sort((a, b) => b.wins - a.wins || b.compared - a.compared);
}

export function convertedClicks(ids: string[], orders: { click_id: string; cancelled: boolean }[]) {
  const tracked = new Set(ids);
  return new Set(orders.filter(o => !o.cancelled && tracked.has(o.click_id)).map(o => o.click_id)).size;
}
