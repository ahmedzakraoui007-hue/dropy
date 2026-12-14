import { readFile } from "node:fs/promises";

const base = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const resend = process.env.RESEND_API_KEY || "";
const from = process.env.PARAMIN_ALERT_FROM || process.env.SMTP_USER || "";
const smtp = process.env.SMTP_HOST ? { host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 465), secure: Number(process.env.SMTP_PORT || 465) === 465, auth: { user: process.env.SMTP_USER || "", pass: process.env.SMTP_PASS || "" } } : null;
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://paramini.tn").replace(/\/$/, "");
const dry = process.argv.includes("--dry");

const fmt = (n) => Number(n).toFixed(3).replace(".", ",");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function rest(path, init = {}) {
  const res = await fetch(`${base}/rest/v1/${path}`, { ...init, headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(init.headers || {}) }, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`${init.method || "GET"} ${path} : ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

function mail(a, p, shop) {
  const ar = a.lang === "ar";
  const url = `${site}${ar ? "/ar" : ""}/produit/${p.slug}?utm_source=paramin&utm_medium=email&utm_campaign=alerte`;
  const unsub = `${site}${ar ? "/ar" : ""}/alerte/supprimer?t=${a.token}`;
  const subject = ar ? `نقص السوم: ${p.title}` : `Baisse de prix : ${p.title}`;
  const lead = ar ? `أرخص سوم ولّى ${fmt(p.minPrice)} د.ت عند ${shop} (كان ${fmt(a.start_price)} د.ت كيف عملت التنبيه).` : `Le prix le plus bas est maintenant de ${fmt(p.minPrice)} DT chez ${shop} (il était de ${fmt(a.start_price)} DT quand vous avez créé l'alerte).`;
  const cta = ar ? "شوف الأسعار" : "Voir les prix";
  const foot = ar ? "وصلك الإيميل هذا على خاطر طلبت تنبيه سعر على Paramini. التنبيه وفى." : "Vous recevez cet e-mail car vous avez demandé une alerte de prix sur Paramini. Cette alerte est maintenant terminée.";
  const stop = ar ? "احذف المعطيات متاعي" : "Supprimer mes données";
  const html = `<div dir="${ar ? "rtl" : "ltr"}" style="font-family:Arial,sans-serif;color:#1d2328;max-width:520px"><p style="font-size:20px;font-weight:bold;margin:0 0 12px">para<span style="color:#0a8f3c">mini</span></p><p style="font-size:16px;font-weight:bold">${esc(p.title)}</p><p>${esc(lead)}</p><p><a href="${esc(url)}" style="display:inline-block;background:#0a8f3c;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">${esc(cta)}</a></p><p style="font-size:12px;color:#5f6b76">${esc(foot)} <a href="${esc(unsub)}" style="color:#5f6b76">${esc(stop)}</a></p></div>`;
  return { subject, html, unsub };
}

async function main() {
  if (!base || !key) throw new Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");
  const catalog = JSON.parse(await readFile(new URL("../data/catalog.json", import.meta.url), "utf8"));
  const byId = new Map(catalog.products.map((p) => [p.id, p]));
  for (const [a, b] of Object.entries(catalog.aliases || {})) if (!byId.has(a) && byId.has(b)) byId.set(a, byId.get(b));
  const shops = new Map(catalog.shops.map((s) => [s.id, s.name]));
  const settings = await rest("paramin_shop_settings?select=shop,excluded_products");
  const excluded = new Map(settings.map(s => [s.shop,new Set(s.excluded_products || [])]));
  const alerts = await rest("paramin_price_alerts?active=eq.true&select=id,email,product_id,target,start_price,lang,token,created_at&limit=10000");
  const yearAgo = Date.now() - 365 * 86400000;
  const due = [];
  const expired = [];
  for (const a of alerts) {
    if (new Date(a.created_at).getTime() < yearAgo) {
      expired.push(a.id);
      continue;
    }
    const product = byId.get(a.product_id);
    if (!product) continue;
    const offers = product.offers.filter(o => {
      const age = Date.now() - Date.parse(o.checkedAt || "");
      return o.inStock && o.price >= 0.5 && age >= 0 && age <= 72 * 3600000 && !excluded.get(o.shop)?.has(product.id);
    }).sort((a,b)=>a.price-b.price);
    if (!offers.length) continue;
    const p = {...product, offers, minPrice:offers[0].price};
    const limit = a.target != null ? Number(a.target) : Number(a.start_price) * 0.99;
    if (p.minPrice <= limit && p.minPrice < Number(a.start_price)) due.push({ a, p });
  }
  console.log(`${alerts.length} alertes actives, ${due.length} à envoyer, ${expired.length} expirées.`);
  if (expired.length && !dry) {
    for (let i = 0; i < expired.length; i += 100) {
      await rest(`paramin_price_alerts?id=in.(${expired.slice(i, i + 100).join(",")})`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    }
  }
  if (!due.length || dry) return;
  if ((!smtp && !resend) || !from) return console.log("Ni SMTP_HOST ni RESEND_API_KEY configuré : aucun e-mail envoyé.");
  const transport = smtp ? (await import("nodemailer")).default.createTransport(smtp) : null;
  const send = async (to, m) => {
    if (transport) {
      await transport.sendMail({ from, to, subject: m.subject, html: m.html, headers: { "List-Unsubscribe": `<${m.unsub}>` } });
      return true;
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: m.subject, html: m.html, headers: { "List-Unsubscribe": `<${m.unsub}>` } }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`Resend ${res.status} ${await res.text()}`);
    return true;
  };
  let sent = 0;
  for (const { a, p } of due) {
    const shop = shops.get(p.offers.find((o) => o.inStock)?.shop) || "";
    const m = mail(a, p, shop);
    try {
      await send(a.email, m);
    } catch (e) {
      console.error("Envoi impossible", e.message);
      continue;
    }
    await rest(`paramin_price_alerts?id=eq.${a.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ active: false, notified_at: new Date().toISOString() }) });
    sent++;
    await new Promise((r) => setTimeout(r, 600));
  }
  console.log(`${sent} alertes envoyées.`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
