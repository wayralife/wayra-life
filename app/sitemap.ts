import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { localeAlternates, localizedUrl } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";

// Rebuilt at most once an hour, so new products appear without a deploy.
export const revalidate = 3600;

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/shop", priority: 0.9, changeFrequency: "daily" },
  { path: "/our-story", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/support", priority: 0.4, changeFrequency: "yearly" },
  { path: "/shipping-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/refund-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/legal-disclaimer", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
];

function entriesFor(
  path: string,
  extra: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">
): MetadataRoute.Sitemap {
  const { languages } = localeAlternates(routing.defaultLocale, path);
  return routing.locales.map((locale) => ({
    url: localizedUrl(locale, path),
    alternates: { languages },
    ...extra,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_PAGES.flatMap((page) =>
    entriesFor(page.path, {
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })
  );

  try {
    const supabase = createPublicClient();
    const [{ data: products }, { data: categories }] = await Promise.all([
      supabase
        .from("products")
        .select("slug, updated_at")
        .eq("status", "active"),
      supabase.from("categories").select("slug").eq("visible", true),
    ]);

    for (const c of categories ?? []) {
      entries.push(
        ...entriesFor(`/shop?category=${encodeURIComponent(c.slug)}`, {
          changeFrequency: "weekly",
          priority: 0.7,
        })
      );
    }

    for (const p of products ?? []) {
      entries.push(
        ...entriesFor(`/shop/${encodeURIComponent(p.slug)}`, {
          lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
          changeFrequency: "weekly",
          priority: 0.8,
        })
      );
    }
  } catch (err) {
    // A database hiccup should still produce a valid sitemap of the
    // static pages rather than an error page.
    console.error("sitemap: failed to load products/categories", err);
  }

  return entries;
}
