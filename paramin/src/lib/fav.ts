export const FAV_COOKIE = "pm_fav";
export const FAV_MAX = 60;

export const MAX_QUANTITY = 99;
export type Fav = { quantity?: number; id: string; price: number | null };

export function parseFavs(raw: string | undefined | null): Fav[] {
  if (!raw) return [];
  let decoded: string;
  try { decoded = decodeURIComponent(raw); } catch { return []; }
  return decoded
    .split("|")
    .map((x) => {
      const [id, p, count] = x.split(":");
      const quantity = Number(count);
      const price = p ? Number(p) : NaN;
      return /^(?:[0-9a-f]{8}|[0-9a-f]{16})$/.test(id) ? { id, price: Number.isFinite(price) ? price : null, ...(Number.isInteger(quantity) && quantity > 1 && quantity <= MAX_QUANTITY ? { quantity } : {}) } : null;
    })
    .filter((x): x is Fav => x !== null)
    .filter((item, i, list) => list.findIndex(x => x.id === item.id) === i)
    .slice(0, FAV_MAX);
}

export function serializeFavs(list: Fav[]) {
  return encodeURIComponent(list.slice(0, FAV_MAX).map(f => f.quantity && f.quantity > 1 ? `${f.id}:${f.price ?? ""}:${f.quantity}` : f.price != null ? `${f.id}:${f.price}` : f.id).join("|"));
}
