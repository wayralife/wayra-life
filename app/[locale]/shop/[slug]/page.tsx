import type { Metadata } from "next";
import { localizedUrl, pageMetadata, SITE_NAME, SITE_URL, toDescription } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getShopProductBySlug } from "@/lib/products";
import AddToCartButton from "@/components/AddToCartButton";
import { formatGBP } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getShopProductBySlug(locale, slug);
  if (!product) return { robots: { index: false } };

  return pageMetadata({
    locale,
    path: `/shop/${encodeURIComponent(product.slug)}`,
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      toDescription(product.description) ||
      product.name,
    images: product.images.slice(0, 4).map((url) => ({
      url,
      alt: product.imageAlt ?? product.name,
    })),
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getTranslations("product");
  const tShop = await getTranslations("shop");
  const product = await getShopProductBySlug(locale, slug);

  if (!product) {
    notFound();
  }

  const displayPrice =
    product.onSale && product.salePrice != null
      ? product.salePrice
      : product.price;
  const inStock = product.stockQty > 0;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: toDescription(product.description, 5000) || undefined,
    image:
      product.images.length > 0
        ? product.images.map((url) => (url.startsWith("/") ? `${SITE_URL}${url}` : url))
        : undefined,
    category: product.categoryName ?? undefined,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: product.comingSoon ? undefined : {
      "@type": "Offer",
      url: localizedUrl(locale, `/shop/${encodeURIComponent(product.slug)}`),
      priceCurrency: "GBP",
      price: displayPrice.toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: SITE_NAME },
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <JsonLd data={productJsonLd} />
      <Link href="/shop" className="text-sm text-black/60 hover:underline">
        ← {t("backToShop")}
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-black/5">
          {product.imageUrl ? (
            // Plain img, not next/image: product photos can be added by the
            // admin from any URL, and next/image requires each host to be
            // allow-listed in next.config.ts ahead of time.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.imageAlt ?? product.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-black/40">
              WAYRA
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-semibold">{product.name}</h1>
          <p className="mt-1 text-xs uppercase tracking-wide text-black/40">
            {tShop("sku")}: {product.sku}
          </p>

          <div className="mt-4 flex items-baseline gap-3">
            {product.comingSoon ? (
              <span className="text-xl font-medium uppercase tracking-wide text-black/60">
                {tShop("comingSoon")}
              </span>
            ) : (
              <span className="text-2xl font-semibold">
                {formatGBP(displayPrice)}
              </span>
            )}
            {!product.comingSoon && product.onSale && product.salePrice != null && (
              <span className="text-black/40 line-through">
                {formatGBP(product.price)}
              </span>
            )}
          </div>

          {product.description && (
            <p className="mt-6 whitespace-pre-line text-black/70">
              {product.description}
            </p>
          )}

          {product.comingSoon ? (
            <div className="mt-8 rounded-md border border-black/10 bg-black/[0.02] p-4 text-sm text-black/70">
              {t("comingSoonNote")}{" "}
              <Link href="/support" className="underline">
                {t("comingSoonContact")}
              </Link>
            </div>
          ) : (
          <div className="mt-8">
            <AddToCartButton
              productId={product.id}
              slug={product.slug}
              name={product.name}
              price={displayPrice}
              imageUrl={product.imageUrl}
              disabled={!inStock}
            />
            <p className="mt-3 text-xs text-black/50">{t("cartWip")}</p>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}