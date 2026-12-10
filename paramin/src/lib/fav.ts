export const FAV_COOKIE = "pm_fav";
export const FAV_MAX = 60;

export type Fav = { id: string; price: number | null };

export function parseFavs(raw: string | undefined | null): Fav[] {
  if (!raw) return [];
  let decoded: string;
  try { decoded = decodeURIComponent(raw); } catch { return []; }
  return decoded
    .split("|")
    .map((x) => {
      const [id, p] = x.split(":");
      const price = p ? Number(p) : NaN;
      return /^(?:[0-9a-f]{8}|[0-9a-f]{16})$/.test(id) ? { id, price: Number.isFinite(price) ? price : null } : null;
    })
    .filter((x): x is Fav => x !== null)
    .slice(0, FAV_MAX);
}

export function serializeFavs(list: Fav[]) {
  return encodeURIComponent(list.slice(0, FAV_MAX).map((f) => (f.price != null ? `${f.id}:${f.price}` : f.id)).join("|"));
}
