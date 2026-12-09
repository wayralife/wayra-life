import type { Metadata } from "next";
import { getTranslations as getMetaTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/site";
import { getTranslations } from "next-intl/server";
import ContactForm from "@/components/ContactForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tMeta = await getMetaTranslations({ locale, namespace: "meta" });
  const tPage = await getMetaTranslations({ locale, namespace: "nav" });
  return pageMetadata({
    locale,
    path: "/support",
    title: tPage("support"),
    description: tMeta("supportDescription"),
  });
}

export default async function SupportPage() {
  const t = await getTranslations("support");

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <p className="mt-3 text-black/60">{t("intro")}</p>

      <div className="mt-8">
        <ContactForm />
      </div>

      <p className="mt-8 text-sm text-black/50">
        {t("emailNote")}{" "}
        <a href="mailto:info@wayra.life" className="underline">
          info@wayra.life
        </a>
      </p>
    </div>
  );
}