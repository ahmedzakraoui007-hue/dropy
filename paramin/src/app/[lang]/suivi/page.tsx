import Routine from "@/components/Routine";
import InstallApp from "@/components/InstallApp";
import { getT } from "@/lib/i18n";
import { WatchList } from "@/components/WatchList";
import type { Lang } from "@/lib/site";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  const { lang } = await params;
  const { t } = getT(lang);
  const ar = lang === "ar";
  return (
    <div className="mx-auto max-w-2xl px-4 py-7">
      <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">
        {ar ? "الأسعار اللي نتابع فيها" : "Mes prix suivis"}
      </h1>
      <p className="mb-6 mt-2 text-sm text-ink-soft">
        {ar
          ? "نقارن بأوّل سعر سجّلتو هنا من غير التوصيل. القائمة في المتصفّح هذا فقط، بلا إيميل تلقائي. حذف منتج لا يوقف التنبيه. لإلغائه استعمل الرابط في البريد."
          : "Évolution depuis l’ajout, hors livraison. Cette liste reste dans ce navigateur, sans e-mail automatique. Retirer un produit ne désactive pas une alerte. Utilisez le lien reçu par e-mail."}
      </p>
      <Routine lang={lang}/>
      <InstallApp lang={lang} />
      <WatchList lang={lang} labels={process.env.PARAMIN_ALERTS === "0" ? undefined : { title: t.alertTitle, sub: t.alertSub, email: t.alertEmail, target: t.alertTarget, btn: t.alertBtn, ok: t.alertOk, err: t.alertErr, tooMany: t.alertTooMany, fail: t.alertFail, consent: t.alertConsent }} />
    </div>
  );
}
