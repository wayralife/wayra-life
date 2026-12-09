import type { Metadata } from "next";
import { getTranslations as getMetaTranslations } from "next-intl/server";
import { pageMetadata, localizedUrl, SITE_NAME, SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getShopCategories, getShopProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { getContentBlock } from "@/lib/content";

interface HomeStory {
  imageUrl?: string;
  title?: string;
  body?: string;
}

/** "## Heading" lines become sub-headings; every other line a paragraph. */
function renderStoryBody(body: string) {
  return body
    .split(/\r?\n+/)
    .filter((line) => line.trim() !== "")
    .map((line, i) =>
      line.startsWith("## ") ? (
        <h3 key={i} className="mt-8 text-lg font-semibold first:mt-0">
          {line.slice(3).trim()}
        </h3>
      ) : (
        <p key={i} className="mt-3 leading-relaxed text-black/70">
          {line.trim()}
        </p>
      )
    );
}

function StorySection({
  story,
  imageRight = false,
}: {
  story: HomeStory;
  imageRight?: boolean;
}) {
  return (
    <section
      className={`border-t border-black/10 ${imageRight ? "bg-white" : "bg-[#F6F1E7]"}`}
    >
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-16 md:grid-cols-2 md:gap-14">
        {story.imageUrl && (
          // Plain img, not next/image: set by the admin, any host.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={story.imageUrl}
            alt=""
            className={`w-full rounded-lg object-cover md:sticky md:top-8 ${
              imageRight ? "md:order-2" : ""
            }`}
          />
        )}
        <div className={story.imageUrl ? undefined : "md:col-span-2"}>
          {story.title && (
            <h2 className="mb-6 text-3xl font-semibold tracking-tight">
              {story.title}
            </h2>
          )}
          {renderStoryBody(story.body ?? "")}
        </div>
      </div>
    </section>
  );
}

interface HomeHero {
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tMeta = await getMetaTranslations({ locale, namespace: "meta" });
  const base = pageMetadata({
    locale,
    path: "",
    title: tMeta("siteTitle"),
    description: tMeta("siteDescription"),
  });
  // Home page uses the full title, without the "| WAYRA.life" suffix.
  return { ...base, title: { absolute: tMeta("siteTitle") } };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("home");
  const [categories, allProducts] = await Promise.all([
    getShopCategories(locale),
    getShopProducts(locale),
  ]);
  const featuredProducts = allProducts.slice(0, 8);
  const [hero, story, textilesStory] = await Promise.all([
    getContentBlock<HomeHero>("home_hero", locale),
    getContentBlock<HomeStory>("home_story", locale),
    getContentBlock<HomeStory>("home_story_textiles", locale),
  ]);

  const heroTitle = hero?.heroTitle || t("heroTitle");
  const heroSubtitle = hero?.heroSubtitle || t("heroSubtitle");
  // First line of the title = big brand name; the rest = one-line tagline.
  const [titleMain, ...taglineLines] = heroTitle.split(/\r?\n/).map((line) => line.trim());
  const titleTagline = taglineLines.join(" ").trim();
  const ctaLabel = hero?.ctaLabel || t("shopNow");
  const ctaUrl = hero?.ctaUrl || "/shop";
  const isExternalCta = ctaUrl.startsWith("http");

  const hasBackground = Boolean(hero?.heroImageUrl);

  const ctaClassName = hasBackground
    ? "mt-8 inline-block rounded-md bg-white px-8 py-3 text-black transition hover:bg-white/90"
    : "mt-8 inline-block rounded-md bg-black px-8 py-3 text-white transition hover:bg-black/80";

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/images/wayra-logo.jpg`,
        email: "info@wayra.life",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: localizedUrl(locale),
        inLanguage: locale,
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${localizedUrl(locale, "/shop")}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <div>
      <JsonLd data={organizationJsonLd} />
      {hasBackground ? (
        // Full-bleed hero: breaks out of any parent max-width so the image
        // spans edge-to-edge, with the text in the upper quarter (over the sky,
        // keeping the mountains and lake visible).
        <section className="relative flex min-h-[70vh] w-full items-start justify-center overflow-hidden pt-[10vh] text-center sm:min-h-[80vh] sm:pt-[12vh]">
          {/* Plain img, not next/image: this URL is set by the admin and
              can come from any host. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hero!.heroImageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 mx-auto max-w-4xl px-4">
            <h1 className="font-semibold tracking-tight text-white">
              <span className="block text-4xl sm:text-6xl">{titleMain}</span>
              {titleTagline && (
                <span className="mt-3 block text-xl font-medium sm:whitespace-nowrap sm:text-3xl">
                  {titleTagline}
                </span>
              )}
            </h1>
            {heroSubtitle && (
              <p className="mt-4 whitespace-pre-line text-white/90">
                {heroSubtitle}
              </p>
            )}
            {isExternalCta ? (
              <a href={ctaUrl} className={ctaClassName}>
                {ctaLabel}
              </a>
            ) : (
              <Link href={ctaUrl} className={ctaClassName}>
                {ctaLabel}
              </Link>
            )}
          </div>
        </section>
      ) : (
        <div className="mx-auto max-w-6xl px-4 pt-16">
          <section className="mx-auto max-w-4xl text-center">
            <h1 className="font-semibold tracking-tight">
              <span className="block text-4xl sm:text-6xl">{titleMain}</span>
              {titleTagline && (
                <span className="mt-3 block text-xl font-medium sm:whitespace-nowrap sm:text-3xl">
                  {titleTagline}
                </span>
              )}
            </h1>
            {heroSubtitle && (
              <p className="mt-4 whitespace-pre-line text-black/70">
                {heroSubtitle}
              </p>
            )}
            {isExternalCta ? (
              <a href={ctaUrl} className={ctaClassName}>
                {ctaLabel}
              </a>
            ) : (
              <Link href={ctaUrl} className={ctaClassName}>
                {ctaLabel}
              </Link>
            )}
          </section>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-16">
        <section className={hasBackground ? undefined : "mt-16"}>
          <h2 className="mb-6 text-center text-sm uppercase tracking-widest text-black/50">
            {t("categoriesTitle")}
          </h2>
          {categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={{
                    pathname: "/shop",
                    query: { category: category.slug },
                  }}
                  className="rounded-lg border border-black/10 p-6 text-center transition hover:border-black/30 hover:shadow-sm"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      </div>

      {story?.body && <StorySection story={story} />}

      {featuredProducts.length > 0 && (
        <section className="border-t border-black/10">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-3xl font-semibold tracking-tight">
                {t("collectionTitle")}
              </h2>
              <Link href="/shop" className="text-sm underline">
                {t("viewAll")} →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
      {textilesStory?.body && (
        <StorySection story={textilesStory} imageRight />
      )}
    </div>
  );
}