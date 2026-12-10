"use client";

import { useEffect, useRef, useState } from "react";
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
  // Language menu: opens on hover (desktop) and on tap (phones, which
  // have no hover). Closes on a tap outside it.
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!langOpen) return;
    function close(e: MouseEvent | TouchEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
    };
  }, [langOpen]);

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

        <div className="flex w-full flex-nowrap items-center gap-3 text-sm sm:ml-auto sm:w-auto sm:gap-4">
          <SearchBar />

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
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

            <div ref={langRef} className="group relative">
              <button
                type="button"
                onClick={() => setLangOpen((open) => !open)}
                aria-haspopup="true"
                aria-expanded={langOpen}
                aria-label="Change language"
                className="flex items-center gap-1 rounded-md px-1 py-1 font-semibold"
              >
                {locale.toUpperCase()}
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden
                  className={`h-4 w-4 transition-transform group-hover:rotate-180 ${
                    langOpen ? "rotate-180" : ""
                  }`}
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              <div
                className={`absolute right-0 top-full z-20 flex flex-col items-end gap-1 pt-2 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 ${
                  langOpen ? "visible opacity-100" : "invisible opacity-0"
                }`}
              >
                <div className="flex flex-col items-end gap-1 rounded-md border border-black/10 bg-white px-3 py-2 shadow-md dark:bg-black">
                  {routing.locales
                    .filter((loc) => loc !== locale)
                    .map((loc) => (
                      <Link
                        key={loc}
                        href={pathname}
                        locale={loc}
                        onClick={() => setLangOpen(false)}
                        className="px-1 py-1 text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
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