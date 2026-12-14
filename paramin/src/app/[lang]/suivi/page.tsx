import { WatchList } from "@/components/WatchList";
import type { Lang } from "@/lib/site";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  const { lang } = await params;
  const ar = lang === "ar";
  return (
    <div className="mx-auto max-w-2xl px-4 py-7">
      <h1 className="text-2xl font-bold">
        {ar ? "الأسعار اللي نتابع فيها" : "Mes prix suivis"}
      </h1>
      <p className="mb-6 mt-2 text-sm text-ink-soft">
        {ar
          ? "نقارن بأوّل سعر سجّلتو هنا من غير التوصيل. القائمة في المتصفّح هذا فقط، بلا إيميل."
          : "Évolution depuis l’ajout, hors livraison. Cette liste reste dans ce navigateur, sans envoi d’e-mail."}
      </p>
      <WatchList lang={lang} />
    </div>
  );
}
