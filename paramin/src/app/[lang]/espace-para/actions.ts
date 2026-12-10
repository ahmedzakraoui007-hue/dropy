"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase";
import { getPartner, getSettings } from "@/lib/partner";
import { isLang, lp, SITE_URL, type Lang } from "@/lib/site";

const langOf = (v: FormDataEntryValue | null): Lang => (typeof v === "string" && isLang(v) ? v : "fr");

export async function sendLink(form: FormData) {
  const lang = langOf(form.get("lang"));
  const email = String(form.get("email") || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) redirect(`${lp(lang, "/espace-para/connexion")}?e=1`);
  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, { auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false } });
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${SITE_URL}${lp(lang, "/espace-para/auth/callback")}` },
  });
  if (error && !/signups not allowed|user not found/i.test(error.message)) console.error("paramin login", error.message);
  redirect(`${lp(lang, "/espace-para/connexion")}?sent=1`);
}

export async function startSession(lang: Lang, accessToken: string, refreshToken: string) {
  const base = lp(lang, "/espace-para");
  if (typeof accessToken !== "string" || typeof refreshToken !== "string" || accessToken.length > 4000 || refreshToken.length > 500) redirect(`${base}/connexion?expired=1`);
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  redirect(error ? `${base}/connexion?expired=1` : base);
}

export async function exchangeCode(lang: Lang, code: string) {
  const base = lp(lang, "/espace-para");
  const supabase = await supabaseServer();
  const { error } = typeof code === "string" && code.length < 500 ? await supabase.auth.exchangeCodeForSession(code) : { error: true };
  redirect(error ? `${base}/connexion?expired=1` : base);
}

export async function logout(form: FormData) {
  const lang = langOf(form.get("lang"));
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect(lp(lang, "/espace-para/connexion"));
}

async function writeSettings(supabase: NonNullable<Awaited<ReturnType<typeof getPartner>>>["supabase"], shop: string, values: Record<string, unknown>) {
  const row = { ...values, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("paramin_shop_settings").update(row).eq("shop", shop).select("shop");
  if (error) return error;
  if (data?.length) return null;
  const { error: insertError } = await supabase.from("paramin_shop_settings").insert({ shop, ...row });
  return insertError;
}

function isPartnerPath(path: string) {
  return /^\/(?:ar\/)?espace-para(?:[/?#]|$)/.test(path) && !path.includes("\\");
}

const ID_RE = /([0-9a-f]{16}|[0-9a-f]{8})(?:[/?#].*)?$/i;

export async function saveSettings(form: FormData) {
  const lang = langOf(form.get("lang"));
  const shop = String(form.get("shop") || "");
  const back = `${lp(lang, "/espace-para/reglages")}?shop=${encodeURIComponent(shop)}`;
  const partner = await getPartner();
  if (!partner || !partner.shops.some((s) => s.id === shop)) redirect(lp(lang, "/espace-para/connexion"));
  const rawFree = String(form.get("free_shipping_from") || "").replace(/[^0-9.,]/g, "").replace(",", ".");
  const free = rawFree === "" ? null : Number(rawFree);
  if (free != null && (!Number.isFinite(free) || free < 0 || free >= 10000)) redirect(`${back}&err=1`);
  const phone = String(form.get("phone") || "").trim().slice(0, 30) || null;
  const rawFee = String(form.get("shipping_fee") || "").replace(/[^0-9.,]/g, "").replace(",", ".");
  const fee = rawFee === "" ? null : Number(rawFee);
  if (fee != null && (!Number.isFinite(fee) || fee < 0 || fee >= 100)) redirect(`${back}&err=1`);
  const excluded = [
    ...new Set(
      String(form.get("excluded") || "")
        .split(/\s+/)
        .map((l) => l.trim().match(ID_RE)?.[1]?.toLowerCase())
        .filter((x): x is string => Boolean(x)),
    ),
  ].slice(0, 1000);
  const error = await writeSettings(partner.supabase, shop, { free_shipping_from: free, shipping_fee: fee, phone, excluded_products: excluded });
  if (error) {
    console.error("paramin settings", error.message);
    redirect(`${back}&err=1`);
  }
  revalidatePath("/", "layout");
  redirect(`${back}&ok=1`);
}

export async function toggleFollow(form: FormData) {
  const lang = langOf(form.get("lang"));
  const shop = String(form.get("shop") || "");
  const target = String(form.get("target") || "").slice(0, 40);
  const back = String(form.get("back") || lp(lang, "/espace-para/concurrents"));
  const partner = await getPartner();
  if (!partner || !partner.shops.some((s) => s.id === shop)) redirect(lp(lang, "/espace-para/connexion"));
  const current = await getSettings(partner.supabase, shop);
  const set = new Set(current.followed);
  if (set.has(target)) set.delete(target);
  else if (target && target !== shop && set.size < 8) set.add(target);
  const error = await writeSettings(partner.supabase, shop, { followed: [...set] });
  if (error) console.error("paramin follow", error.message);
  redirect(isPartnerPath(back) ? back : lp(lang, "/espace-para/concurrents"));
}

export async function toggleExclude(form: FormData) {
  const lang = langOf(form.get("lang"));
  const shop = String(form.get("shop") || "");
  const id = String(form.get("product") || "").slice(0, 40);
  const back = String(form.get("back") || "");
  const partner = await getPartner();
  if (!partner || !partner.shops.some((s) => s.id === shop)) redirect(lp(lang, "/espace-para/connexion"));
  const current = await getSettings(partner.supabase, shop);
  const set = new Set(current.excluded_products);
  if (set.has(id)) set.delete(id);
  else if (id && set.size < 1000) set.add(id);
  const error = await writeSettings(partner.supabase, shop, { excluded_products: [...set] });
  if (error) console.error("paramin exclude", error.message);
  revalidatePath("/", "layout");
  redirect(isPartnerPath(back) ? back : lp(lang, "/espace-para"));
}
