const fmt = (n) => Number(n).toFixed(3).replace(".", ",");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function mail(a, p, shop, site) {
  const ar = a.lang === "ar";
  const url = `${site}${ar ? "/ar" : ""}/produit/${p.slug}?utm_source=paramin&utm_medium=email&utm_campaign=alerte`;
  const unsub = `${site}${ar ? "/ar" : ""}/alerte/supprimer?t=${a.token}`;
  const restock = a.start_price == null;
  const subject = restock ? (ar ? `رجع متوفر: ${p.title}` : `De retour en stock : ${p.title}`) : ar ? `نقص السوم: ${p.title}` : `Baisse de prix : ${p.title}`;
  const lead = restock ? (ar ? `رجع متوفر عند ${shop} بـ ${fmt(p.minPrice)} د.ت.` : `Ce produit est de nouveau disponible chez ${shop} à ${fmt(p.minPrice)} DT.`) : ar ? `أرخص سوم ولّى ${fmt(p.minPrice)} د.ت عند ${shop} (كان ${fmt(a.start_price)} د.ت كيف عملت التنبيه).` : `Le prix le plus bas est maintenant de ${fmt(p.minPrice)} DT chez ${shop} (il était de ${fmt(a.start_price)} DT quand vous avez créé l'alerte).`;
  const cta = ar ? "شوف الأسعار" : "Voir les prix";
  const foot = ar ? "وصلك الإيميل هذا على خاطر طلبت تنبيه على Paramini. التنبيه وفى." : "Vous recevez cet e-mail car vous avez demandé une alerte sur Paramini. Cette alerte est maintenant terminée.";
  const stop = ar ? "احذف المعطيات متاعي" : "Supprimer mes données";
  const html = `<div dir="${ar ? "rtl" : "ltr"}" style="font-family:Arial,sans-serif;color:#1d2328;max-width:520px"><p style="font-size:20px;font-weight:bold;margin:0 0 12px">para<span style="color:#0a8f3c">mini</span></p><p style="font-size:16px;font-weight:bold">${esc(p.title)}</p><p>${esc(lead)}</p><p><a href="${esc(url)}" style="display:inline-block;background:#0a8f3c;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">${esc(cta)}</a></p><p style="font-size:12px;color:#5f6b76">${esc(foot)} <a href="${esc(unsub)}" style="color:#5f6b76">${esc(stop)}</a></p></div>`;
  return { subject, html, unsub };
}
