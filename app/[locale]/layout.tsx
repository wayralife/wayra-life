import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { IS_INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/site";
import { getSearchIndexingEnabled } from "@/lib/settings";
import { CartProvider } from "@/lib/cart-context";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageViewTracker from "@/components/PageViewTracker";
import "../globals.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const indexable = IS_INDEXABLE && (await getSearchIndexingEnabled());
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("siteTitle"), template: `%s | ${SITE_NAME}` },
    description: t("siteDescription"),
    applicationName: SITE_NAME,
    ...(indexable ? {} : { robots: { index: false, follow: false } }),
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-white text-black antialiased">
        <NextIntlClientProvider>
          <CartProvider>
            <PageViewTracker />
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}