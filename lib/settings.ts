import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";

export interface StoreSettings {
  shippingUkStandard: number;
  freeShippingThreshold: number | null;
  shippingLabel: string;
  deliveryDaysMin: number;
  deliveryDaysMax: number;
  defaultCarrier: string;
  notificationEmail: string | null;
  collectPhone: boolean;
  searchIndexing: boolean;
  companyName: string | null;
  companyNumber: string | null;
  companyAddress: string | null;
  vatNumber: string | null;
  updatedAt: string | null;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  shippingUkStandard: 0,
  freeShippingThreshold: null,
  shippingLabel: "UK Standard Delivery",
  deliveryDaysMin: 2,
  deliveryDaysMax: 5,
  defaultCarrier: "Royal Mail",
  notificationEmail: null,
  collectPhone: true,
  searchIndexing: false,
  companyName: null,
  companyNumber: null,
  companyAddress: null,
  vatNumber: null,
  updatedAt: null,
};

/**
 * Reads the single-row `store_settings` table (id = 1). Publicly readable
 * via RLS, so this works for anonymous checkout too. Falls back to safe
 * defaults (free shipping, no threshold) if the row can't be read, so a
 * settings problem never breaks checkout.
 */
export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("store_settings")
    .select(
      "shipping_uk_standard, free_shipping_threshold, shipping_label, delivery_days_min, delivery_days_max, default_carrier, notification_email, collect_phone, search_indexing, company_name, company_number, company_address, vat_number, updated_at"
    )
    .eq("id", 1)
    .maybeSingle();

  if (!data) return DEFAULT_SETTINGS;

  return {
    shippingUkStandard: Number(data.shipping_uk_standard),
    freeShippingThreshold:
      data.free_shipping_threshold == null
        ? null
        : Number(data.free_shipping_threshold),
    shippingLabel: data.shipping_label,
    deliveryDaysMin: data.delivery_days_min,
    deliveryDaysMax: data.delivery_days_max,
    defaultCarrier: data.default_carrier,
    notificationEmail: data.notification_email,
    collectPhone: data.collect_phone,
    searchIndexing: data.search_indexing,
    companyName: data.company_name,
    companyNumber: data.company_number,
    companyAddress: data.company_address,
    vatNumber: data.vat_number,
    updatedAt: data.updated_at,
  };
}

/** Shipping cost for a given order subtotal, applying the free threshold. */
export function shippingCostFor(
  settings: StoreSettings,
  subtotal: number
): number {
  if (
    settings.freeShippingThreshold != null &&
    subtotal >= settings.freeShippingThreshold
  ) {
    return 0;
  }
  return settings.shippingUkStandard;
}

/**
 * Whether search engines may index the site — the "Visible in Google"
 * switch on the admin Settings page. Read with the cookie-less client so
 * it works in robots.txt too. Defaults to false (hidden) on any error, so
 * an unfinished shop is never indexed by accident.
 */
export async function getSearchIndexingEnabled(): Promise<boolean> {
  try {
    const { data } = await createPublicClient()
      .from("store_settings")
      .select("search_indexing")
      .eq("id", 1)
      .maybeSingle();
    return data?.search_indexing === true;
  } catch {
    return false;
  }
}
