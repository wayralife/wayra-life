"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useCart } from "@/lib/cart-context";
import SearchBar from "@/components/SearchBar";
import AccountNavLink from "@/components/AccountNavLink";
import ShopNavDropdown from "@/components/ShopNavDropdown";

export default function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const { totalItems, isLoaded } = useCart();

  return (
    <header className="border-b border-black/10">
      <div className="flex w-full flex-wrap items-center gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center"
          style={{ minWidth: "6rem", minHeight: "6rem" }}
        >
          <Image
            src="/images/wayra-logo-transparent.png"
            alt="WAYRA.life"
            width={220}
            height={220}
            className="h-24 w-24 shrink-0 object-contain"
            style={{ minWidth: "6rem", minHeight: "6rem" }}
            priority
          />
        </Link>

        <nav className="flex flex-wrap items-center gap-5 text-sm">
          <Link href="/">{t("home")}</Link>
          <ShopNavDropdown />
          <Link href="/our-story">{t("ourStory")}</Link>
          <Link href="/support">{t("support")}</Link>
        </nav>

        <div className="ml-auto flex flex-wrap items-center gap-4 text-sm">
          <SearchBar />

          <div className="flex items-center gap-5">
            <AccountNavLink />

            <Link href="/cart" className="flex items-center gap-1.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path
                  d="M3 6h2l1.6 9.6A2 2 0 0 0 8.57 17H18a2 2 0 0 0 1.96-1.6L21 9H6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-xs font-medium text-white">
                {isLoaded ? totalItems : 0}
              </span>
            </Link>

            <div className="group relative">
              <span className="cursor-default select-none font-semibold">
                {locale.toUpperCase()}
              </span>

              <div
                className="invisible absolute right-0 top-full z-20 flex flex-col items-end gap-1 pt-2 opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100"
              >
                <div className="flex flex-col items-end gap-1 rounded-md border border-black/10 bg-white px-3 py-2 shadow-md dark:bg-black">
                  {routing.locales
                    .filter((loc) => loc !== locale)
                    .map((loc) => (
                      <Link
                        key={loc}
                        href={pathname}
                        locale={loc}
                        className="text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
                      >
                        {loc.toUpperCase()}
                      </Link>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}