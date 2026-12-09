import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

export const SITE_NAME = "WAYRA.life";

/**
 * Absolute base URL of the live site, used for canonical links, the
 * sitemap and social previews. Order of preference:
 * 1. NEXT_PUBLIC_SITE_URL, if set in Vercel (e.g. https://wayra.life)
 * 2. Vercel's production domain (automatically wayra.life once the domain
 *    is attached to the project; wayra-life.vercel.app until then)
 * 3. localhost for local development
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/**
 * Only the production deployment should be indexed by search engines —
 * preview deployments would otherwise show up as duplicate content.
 */
export const IS_INDEXABLE =
  !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";

export const DEFAULT_OG_IMAGE = {
  url: "/images/og-default.jpg",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
};

const OG_LOCALES: Record<string, string> = {
  en: "en_GB",
  pl: "pl_PL",
  es: "es_ES",
};

/** Absolute URL for a locale + path, e.g. ("pl", "/shop") → …/pl/shop */
export function localizedUrl(locale: string, path = ""): string {
  const clean = path === "/" ? "" : path;
  return `${SITE_URL}/${locale}${clean}`;
}

/** canonical + hreflang alternates for a page that exists in every locale. */
export function localeAlternates(locale: string, path = "") {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) {
    languages[l] = localizedUrl(l, path);
  }
  languages["x-default"] = localizedUrl(routing.defaultLocale, path);
  return { canonical: localizedUrl(locale, path), languages };
}

interface PageMetadataInput {
  locale: string;
  path: string;
  title: string;
  description: string;
  images?: { url: string; width?: number; height?: number; alt?: string }[];
  type?: "website" | "article";
}

/** Full metadata for a public page: title, description, hreflang, social. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  images,
  type = "website",
}: PageMetadataInput): Metadata {
  const ogImages = images && images.length > 0 ? images : [DEFAULT_OG_IMAGE];
  return {
    title,
    description,
    alternates: localeAlternates(locale, path),
    openGraph: {
      type,
      siteName: SITE_NAME,
      title,
      description,
      url: localizedUrl(locale, path),
      locale: OG_LOCALES[locale] ?? "en_GB",
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => OG_LOCALES[l]),
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImages.map((i) => i.url),
    },
  };
}

/** For private pages (admin, account, cart, login). */
export const NO_INDEX: Metadata = {
  robots: { index: false, follow: false },
};

/** Trims text to a search-result-friendly length (~155 chars). */
export function toDescription(text: string | null | undefined, max = 155) {
  const plain = (text ?? "").replace(/\s+/g, " ").replace(/#+\s/g, "").trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length) + "…";
}
