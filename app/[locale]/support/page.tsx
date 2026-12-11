import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import ContactForm from "@/components/ContactForm";
import EmailUsLink from "@/components/EmailUsLink";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  const tPage = await getTranslations({ locale, namespace: "nav" });
  return pageMetadata({
    locale,
    path: "/support",
    title: tPage("support"),
    description: tMeta("supportDescription"),
  });
}

const QUICK_LINKS = [
  { href: "/shipping-policy", key: "linkShipping" },
  { href: "/refund-policy", key: "linkReturns" },
  { href: "/faq", key: "linkFaq" },
  { href: "/account", key: "linkAccount" },
] as const;

export default async function SupportPage() {
  const t = await getTranslations("support");

  return (
    <div>
      {/* Hero banner: Grzegorz's photo of the Atacama Desert at sunset */}
      <section className="relative h-56 w-full overflow-hidden sm:h-72 lg:h-80">
        <Image
          src="/images/contact-atacama.jpg"
          alt={t("heroAlt")}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_45%]"
        />
        <div className="absolute inset-0 bg-black/15" />
        <div className="absolute inset-0 flex items-start justify-center pt-[12%] sm:pt-16">
          <h1 className="text-center text-4xl font-semibold uppercase tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-5xl lg:text-6xl">
            {t("heroTitle")}
          </h1>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-16">
        {/* Left: greeting, email, quick answers */}
        <div className="flex flex-col gap-5">
          <div className="rounded-3xl bg-[#F3EBDD] p-7 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E4C26]">
              {t("eyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-[#3B2A17] sm:text-4xl">
              {t("greetingTitle")}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#3B2A17]/80 sm:text-lg">
              {t("greetingText")}
            </p>
          </div>

          <div className="rounded-3xl border border-[#6E4C26]/15 bg-white p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E4C26]/70">
              {t("emailCardLabel")}
            </p>
            <p className="mt-2 text-black/60">{t("emailCardText")}</p>
            <EmailUsLink
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#6E4C26]/30 px-5 py-2.5 font-medium text-[#3B2A17] transition hover:bg-[#6E4C26] hover:text-white"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              {t("emailCardButton")}
            </EmailUsLink>
          </div>

          <div className="rounded-3xl border border-[#6E4C26]/15 bg-white p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E4C26]/70">
              {t("quickTitle")}
            </p>
            <ul className="mt-3 divide-y divide-black/5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-center justify-between py-3 text-[#3B2A17] transition hover:text-[#6E4C26]"
                  >
                    <span>{t(link.key)}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: the form */}
        <div id="contact-form" className="scroll-mt-24 rounded-3xl bg-[#FAF7F2] p-7 sm:p-9">
          <h2 className="text-2xl font-semibold text-[#3B2A17] sm:text-3xl">
            {t("formTitle")}
          </h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
