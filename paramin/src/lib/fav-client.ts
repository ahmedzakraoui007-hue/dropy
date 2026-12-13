"use client";

import { journey } from "./journey";
import { FAV_COOKIE, parseFavs, serializeFavs, type Fav } from "./fav";

export function readFavs(): Fav[] {
  const m = document.cookie.match(new RegExp(`(?:^|; )${FAV_COOKIE}=([^;]*)`));
  return parseFavs(m?.[1]);
}

export function writeFavs(list: Fav[]) {
  const sec = typeof location !== "undefined" && location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${FAV_COOKIE}=${serializeFavs(list)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax${sec}`;
  window.dispatchEvent(new Event("pm-fav"));
}

export function toggleFav(id: string, price: number | null) {
  const list = readFavs();
  const next = list.some((f) => f.id === id) ? list.filter((f) => f.id !== id) : [{ id, price }, ...list];
  writeFavs(next);
  if (next.length > list.length) journey("add", id);
  return next.some((f) => f.id === id);
}
