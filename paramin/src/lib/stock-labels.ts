import type { Dict } from "./i18n";
import type { Lang } from "./site";

export const stockLabels = (t: Dict, lang: Lang) => ({
  title: t.stockAlertTitle,
  sub: t.stockAlertSub,
  product: t.stockAlertProduct,
  email: t.alertEmail,
  btn: t.alertBtn,
  sending: lang === "ar" ? "جارٍ التسجيل…" : "Enregistrement…",
  ok: t.stockAlertOk,
  err: t.alertErr,
  tooMany: t.alertTooMany,
  fail: t.alertFail,
  consent: t.alertConsent,
});
