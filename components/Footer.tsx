import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import EmailUsLink from "@/components/EmailUsLink";
import { getShopCategories } from "@/lib/products";
import { getStoreSettings } from "@/lib/settings";
import { legalLabels } from "@/lib/legal-content";

export default async function Footer() {
  const locale = await getLocale();
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();
  const [categories, settings] = await Promise.all([
    getShopCategories(locale),
    getStoreSettings(),
  ]);
  const l = legalLabels(locale);
  // Trader details required for UK online shops (shown once filled in).
  const companyLine = [
    settings.companyName,
    settings.companyNumber && `${l.companyNumber} ${settings.companyNumber}`,
    settings.companyAddress,
    settings.vatNumber && `${l.vatNumber} ${settings.vatNumber}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <footer className="bg-[#6E4C26] text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 text-sm sm:grid-cols-4">
        <div>
          <h3 className="mb-3 font-semibold">{t("shopHeading")}</h3>
          <ul className="flex flex-col gap-2 text-white/75">
            {categories.slice(0, 4).map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="hover:text-white"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">{t("accountHeading")}</h3>
          <ul className="flex flex-col gap-2 text-white/75">
            <li>
              <Link href="/login" className="hover:text-white">
                {t("login")}
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-white">
                {t("myAccount")}
              </Link>
            </li>
            <li>
              <Link href="/login?mode=signup" className="hover:text-white">
                {t("createAccount")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">{t("quickLinksHeading")}</h3>
          <ul className="flex flex-col gap-2 text-white/75">
            <li>
              <Link href="/our-story" className="hover:text-white">
                {t("aboutUs")}
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" className="hover:text-white">
                {t("shippingPolicy")}
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="hover:text-white">
                {t("refundPolicy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                {t("privacyPolicy")}
              </Link>
            </li>
            <li>
              <Link href="/legal-disclaimer" className="hover:text-white">
                {t("legalDisclaimer")}
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-white">
                {t("faq")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">{t("contactHeading")}</h3>
          <p className="text-white/75">
            <EmailUsLink className="inline-flex items-center gap-2 hover:text-white">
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
              {t("email")}
            </EmailUsLink>
          </p>
        </div>
      </div>

      <div className="border-t border-white/15 py-6 text-center text-xs text-white/60">
        © {year} WAYRA.life. {t("rights")}
        {companyLine && <div className="mt-2">{companyLine}</div>}
      </div>
    </footer>
  );
}