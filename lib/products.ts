import { createClient } from "@/lib/supabase/server";

export interface ShopProduct {
  id: string;
  slug: string;
  sku: string;
  price: number;
  salePrice: number | null;
  onSale: boolean;
  stockQty: number;
  comingSoon: boolean;
  categoryId: string | null;
  categorySlug: string | null;
  name: string;
  description: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
}

export interface ShopProductDetail extends ShopProduct {
  seoTitle: string | null;
  seoDescription: string | null;
  images: string[];
  categoryName: string | null;
}

/**
 * Loads active products (optionally filtered by category slug), joined with
 * their translation for the current locale (falling back to English) and
 * their first image.
 */
export async function getShopProducts(
  locale: string,
  categorySlug?: string,
  search?: string
): Promise<ShopProduct[]> {
  const supabase = await createClient();

  let categoryId: string | undefined;
  if (categorySlug) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", categorySlug)
      .maybeSingle();
    if (!category) return [];
    categoryId = category.id;
  }

  let query = supabase
    .from("products")
    .select(
      "id, slug, sku, price, sale_price, on_sale, stock_qty, coming_soon, category_id, categories(slug), product_translations(locale, name, description), product_images(url, alt_text, sort_order)"
    )
    .eq("status", "active")
    .order("sort_order")
    .order("created_at", { ascending: false });

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  const products = data.map((row: any) => {
    const translations: any[] = row.product_translations ?? [];
    const translation =
      translations.find((t) => t.locale === locale) ??
      translations.find((t) => t.locale === "en") ??
      translations[0];

    const images: any[] = [...(row.product_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    const firstImage = images[0];

    return {
      id: row.id,
      slug: row.slug,
      sku: row.sku,
      price: Number(row.price),
      salePrice: row.sale_price ? Number(row.sale_price) : null,
      onSale: row.on_sale,
      stockQty: row.stock_qty,
      comingSoon: row.coming_soon === true,
      categoryId: row.category_id,
      categorySlug: row.categories?.slug ?? null,
      name: translation?.name ?? row.slug,
      description: translation?.description ?? null,
      imageUrl: firstImage?.url ?? null,
      imageAlt: firstImage?.alt_text ?? null,
    };
  });

  // Search is applied in JS rather than SQL: the catalog is small, and the
  // product name lives in a per-locale translation row, which makes a
  // straightforward SQL ILIKE across locales more trouble than it's worth
  // at this scale.
  const trimmedSearch = search?.trim().toLowerCase();
  if (!trimmedSearch) return products;

  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(trimmedSearch) ||
      product.description?.toLowerCase().includes(trimmedSearch) ||
      product.sku.toLowerCase().includes(trimmedSearch)
  );
}

export async function getShopProductBySlug(
  locale: string,
  slug: string
): Promise<ShopProductDetail | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, sku, price, sale_price, on_sale, stock_qty, coming_soon, category_id, categories(slug, category_translations(locale, name)), product_translations(locale, name, description, seo_title, seo_description), product_images(url, alt_text, sort_order)"
    )
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (error || !data) return null;

  const row: any = data;
  const translations: any[] = row.product_translations ?? [];
  const translation =
    translations.find((t) => t.locale === locale) ??
    translations.find((t) => t.locale === "en") ??
    translations[0];

  const images: any[] = [...(row.product_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    price: Number(row.price),
    salePrice: row.sale_price ? Number(row.sale_price) : null,
    onSale: row.on_sale,
    stockQty: row.stock_qty,
    comingSoon: row.coming_soon === true,
    categoryId: row.category_id,
    categorySlug: row.categories?.slug ?? null,
    name: translation?.name ?? row.slug,
    description: translation?.description ?? null,
    imageUrl: images[0]?.url ?? null,
    imageAlt: images[0]?.alt_text ?? null,
    // SEO text only from the visitor's own language — never fall back to
    // another language's SEO copy (name/description fallback is enough).
    seoTitle:
      translations.find((t) => t.locale === locale)?.seo_title || null,
    seoDescription:
      translations.find((t) => t.locale === locale)?.seo_description || null,
    images: images.map((image) => image.url),
    categoryName:
      (row.categories?.category_translations ?? []).find(
        (t: any) => t.locale === locale
      )?.name ??
      (row.categories?.category_translations ?? [])[0]?.name ??
      null,
  };
}

export interface ShopCategory {
  id: string;
  slug: string;
  name: string;
}

export async function getShopCategories(locale: string): Promise<ShopCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, sort_order, category_translations(locale, name)")
    .eq("visible", true)
    .order("sort_order");

  if (error || !data) return [];

  return data.map((row: any) => {
    const translations: any[] = row.category_translations ?? [];
    const translation =
      translations.find((t) => t.locale === locale) ??
      translations.find((t) => t.locale === "en") ??
      translations[0];
    return { id: row.id, slug: row.slug, name: translation?.name ?? row.slug };
  });
}
