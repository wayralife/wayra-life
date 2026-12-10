import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "pl", "es"],
  defaultLocale: "en",
  // The language is already in every URL (/en, /pl, /es), so no cookie is
  // needed to remember it — keeps the site free of non-essential cookies.
  localeCookie: false,
});

export type Locale = (typeof routing.locales)[number];
