import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Rubik } from "next/font/google";
import "../globals.css";
import { getT } from "@/lib/i18n";
import { abs, isLang, LANGS, NOINDEX, SITE_NAME, SITE_URL } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";

const rubik = Rubik({ subsets: ["latin", "arabic"], variable: "--font-rubik", weight: ["400", "500", "600", "700"], display: "swap" });

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const ar = lang === "ar";
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: { default: ar ? "Paramin · مقارن أسعار البارافارماسي في تونس" : "Paramin · Comparateur de prix parapharmacie en Tunisie", template: "%s · Paramin" },
    openGraph: { siteName: SITE_NAME, locale: ar ? "ar_TN" : "fr_TN", type: "website" },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
    ...(NOINDEX ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { dir } = getT(lang);
  return (
    <html lang={lang === "ar" ? "ar-TN" : "fr-TN"} dir={dir} className={rubik.variable}>
      <body className="flex min-h-screen flex-col font-sans text-[15px] antialiased">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">
          {lang === "ar" ? "انتقل إلى المحتوى" : "Aller au contenu"}
        </a>
        <Header lang={lang} />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
              {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#site`,
                name: SITE_NAME,
                url: abs(lang, "/"),
                inLanguage: lang === "ar" ? "ar-TN" : "fr-TN",
                publisher: { "@id": `${SITE_URL}/#org` },
                potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${abs(lang, "/recherche")}?q={search_term_string}` }, "query-input": "required name=search_term_string" },
              },
            ],
          }}
        />
      </body>
    </html>
  );
}
