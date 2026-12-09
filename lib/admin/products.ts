import { createClient } from "@/lib/supabase/server";
import { routing } from "@/i18n/routing";

export interface AdminProductListItem {
  id: string;
  sku: string;
  slug: string;
  price: number;
  stock_qty: number;
  status: string;
  sort_order: number;
  name: string;
  coming_soon: boolean;
}

export async function getAdminProducts(): Promise<AdminProductListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, sku, slug, price, stock_qty, status, sort_order, coming_soon, product_translations(locale, name)"
    )
    .order("sort_order")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row: any) => {
    const translations: any[] = row.product_translations ?? [];
    const translation =
      translations.find((t) => t.locale === "en") ?? translations[0];
    return {
      id: row.id,
      sku: row.sku,
      slug: row.slug,
      price: Number(row.price),
      stock_qty: row.stock_qty,
      status: row.status,
      sort_order: row.sort_order,
      name: translation?.name ?? row.slug,
      coming_soon: row.coming_soon === true,
    };
  });
}

export interface LowStockProduct {
  id: string;
  sku: string;
  slug: string;
  stockQty: number;
  lowStockThreshold: number;
  status: string;
  name: string;
}

/**
 * Active/draft products whose stock has fallen at or below their own
 * low_stock_threshold. Archived products are excluded since there's
 * nothing to reorder for something you've stopped selling.
 */
export async function getLowStockProducts(): Promise<LowStockProduct[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, sku, slug, stock_qty, low_stock_threshold, status, product_translations(locale, name)"
    )
    .neq("status", "archived")
    .eq("coming_soon", false)
    .order("stock_qty", { ascending: true });

  if (error || !data) return [];

  return data
    .filter((row: any) => row.stock_qty <= row.low_stock_threshold)
    .map((row: any) => {
      const translations: any[] = row.product_translations ?? [];
      const translation =
        translations.find((t) => t.locale === "en") ?? translations[0];
      return {
        id: row.id,
        sku: row.sku,
        slug: row.slug,
        stockQty: row.stock_qty,
        lowStockThreshold: row.low_stock_threshold,
        status: row.status,
        name: translation?.name ?? row.slug,
      };
    });
}

export interface AdminCategoryOption {
  id: string;
  name: string;
}

export async function getAdminCategoryOptions(): Promise<AdminCategoryOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, sort_order, category_translations(locale, name)")
    .order("sort_order");

  if (error || !data) return [];

  return data.map((row: any) => {
    const translations: any[] = row.category_translations ?? [];
    const translation =
      translations.find((t) => t.locale === "en") ?? translations[0];
    return { id: row.id, name: translation?.name ?? row.id };
  });
}

export interface AdminProductDetail {
  id: string;
  sku: string;
  slug: string;
  price: number;
  sale_price: number | null;
  on_sale: boolean;
  coming_soon: boolean;
  stock_qty: number;
  status: string;
  featured: boolean;
  category_id: string | null;
  sort_order: number;
  translations: Record<string, { name: string; description: string; seoTitle: string; seoDescription: string }>;
  images: { id: string; url: string; alt_text: string; sort_order: number }[];
}

export async function getAdminProduct(
  id: string
): Promise<AdminProductDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, sku, slug, price, sale_price, on_sale, coming_soon, stock_qty, status, featured, category_id, sort_order, product_translations(locale, name, description, seo_title, seo_description), product_images(id, url, alt_text, sort_order)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  const row: any = data;
  const translations: Record<string, { name: string; description: string; seoTitle: string; seoDescription: string }> =
    {};
  for (const locale of routing.locales) {
    const t = (row.product_translations ?? []).find(
      (tr: any) => tr.locale === locale
    );
    translations[locale] = {
      name: t?.name ?? "",
      description: t?.description ?? "",
      seoTitle: t?.seo_title ?? "",
      seoDescription: t?.seo_description ?? "",
    };
  }

  const images = [...(row.product_images ?? [])].sort(
    (a: any, b: any) => a.sort_order - b.sort_order
  );

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    price: Number(row.price),
    sale_price: row.sale_price != null ? Number(row.sale_price) : null,
    on_sale: row.on_sale,
    coming_soon: row.coming_soon === true,
    stock_qty: row.stock_qty,
    status: row.status,
    featured: row.featured,
    category_id: row.category_id,
    sort_order: row.sort_order,
    translations,
    images: images.map((img: any) => ({
      id: img.id,
      url: img.url,
      alt_text: img.alt_text ?? "",
      sort_order: img.sort_order,
    })),
  };
}