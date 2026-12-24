"use server";

import { getShopSettings } from "./shop-settings";
import { normalizeTarget, validTarget } from "./customer-input";
import { currentOffers } from "./current-offers";
import { getProductById } from "./catalog";

export type AlertState = { status: "idle" | "ok" | "bad_target" | "bad_email" | "too_many" | "error" };

export async function addAlert(_: AlertState, form: FormData): Promise<AlertState> {
  if (process.env.PARAMIN_ALERTS === "0") return { status: "error" };
  if (String(form.get("website") || "")) return { status: "ok" };
  const email = String(form.get("email") || "").trim().slice(0, 200);
  const id = String(form.get("product") || "").slice(0, 16);
  const raw = normalizeTarget(String(form.get("target") || ""));
  const target = raw ? Number(raw) : null;
  const lang = form.get("lang") === "ar" ? "ar" : "fr";
  const p = getProductById(id);
  if (!p) return { status: "error" };
  const start = currentOffers(p,await getShopSettings())[0]?.price;
  if (!start && p.inStockCount) return { status: "error" };
  if (start && !validTarget(raw, start)) return { status:"bad_target" };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { status: "bad_email" };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return { status: "error" };
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/paramin_add_alert`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_email: email, p_product: p.id, p_target: start && target != null && Number.isFinite(target) ? target : null, p_start: start ?? null, p_lang: lang }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  if (!res?.ok) return { status: "error" };
  const r = String(await res.json());
  return { status: r === "ok" ? "ok" : r === "bad_email" ? "bad_email" : r === "too_many" ? "too_many" : "error" };
}

export async function removeAlert(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return "not_found";
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return "not_found";
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/paramin_remove_alert`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_token: token }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  return res?.ok ? String(await res.json()) : "not_found";
}

