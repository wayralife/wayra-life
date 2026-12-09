import type { MetadataRoute } from "next";
import { IS_INDEXABLE, SITE_URL } from "@/lib/site";
import { getSearchIndexingEnabled } from "@/lib/settings";

// Read the Settings switch on every request, so flipping it takes effect
// immediately.
export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!IS_INDEXABLE || !(await getSearchIndexingEnabled())) {
    // Preview deployments, or the shop not launched yet (Settings →
    // "Visible in Google" off): keep everything out of search results.
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/*/admin",
        "/*/account",
        "/*/cart",
        "/*/login",
        "/admin",
        "/account",
        "/cart",
        "/login",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
