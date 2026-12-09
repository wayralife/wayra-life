import type { Metadata } from "next";
import { getTranslations as getMetaTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/site";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tMeta = await getMetaTranslations({ locale, namespace: "meta" });
  const tPage = await getMetaTranslations({ locale, namespace: "legalDisclaimer" });
  return pageMetadata({
    locale,
    path: "/legal-disclaimer",
    title: tPage("title"),
    description: tMeta("legalDescription"),
  });
}

export default async function LegalDisclaimerPage() {
  const t = await getTranslations("legalDisclaimer");

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <div className="mt-4 flex flex-col gap-4 text-black/70">
        <p>{t("body1")}</p>
        <p>{t("body2")}</p>
        <p>{t("body3")}</p>
        <p>{t("body4")}</p>
      </div>
    </div>
  );
}