"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { CARRIERS } from "@/lib/shipping";

export interface SettingsFormState {
  ok: boolean;
  message?: string;
}

function parseMoney(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim().replace(",", ".");
  if (raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 10000) return NaN;
  return Math.round(n * 100) / 100;
}

function parseDays(value: FormDataEntryValue | null): number {
  const n = Number(String(value ?? "").trim());
  return Number.isInteger(n) && n >= 0 && n <= 60 ? n : NaN;
}

export async function updateStoreSettings(
  _prev: SettingsFormState,
  formData: FormData
): Promise<SettingsFormState> {
  let supabase;
  try {
    supabase = await requireAdmin();
  } catch {
    return { ok: false, message: "Not authorised." };
  }

  const shippingRate = parseMoney(formData.get("shipping_uk_standard"));
  const threshold = parseMoney(formData.get("free_shipping_threshold"));
  const daysMin = parseDays(formData.get("delivery_days_min"));
  const daysMax = parseDays(formData.get("delivery_days_max"));
  const label = String(formData.get("shipping_label") ?? "").trim();
  const carrier = String(formData.get("default_carrier") ?? "").trim();
  const email = String(formData.get("notification_email") ?? "").trim();
  const collectPhone = formData.get("collect_phone") === "on";
  const searchIndexing = formData.get("search_indexing") === "on";
  const text = (name: string, max: number) =>
    String(formData.get(name) ?? "").trim().slice(0, max) || null;
  const companyName = text("company_name", 160);
  const companyNumber = text("company_number", 40);
  const companyAddress = text("company_address", 400);
  const vatNumber = text("vat_number", 40);

  if (shippingRate === null || Number.isNaN(shippingRate)) {
    return { ok: false, message: "Shipping price must be a number between 0 and 10,000 (use 0 for free)." };
  }
  if (threshold !== null && Number.isNaN(threshold)) {
    return { ok: false, message: "Free shipping threshold must be a number, or left empty." };
  }
  if (Number.isNaN(daysMin) || Number.isNaN(daysMax) || daysMin > daysMax) {
    return { ok: false, message: "Delivery days must be whole numbers (0–60), with minimum ≤ maximum." };
  }
  if (!label || label.length > 80) {
    return { ok: false, message: "Shipping name is required (max 80 characters)." };
  }
  if (!CARRIERS.includes(carrier as (typeof CARRIERS)[number])) {
    return { ok: false, message: "Choose a carrier from the list." };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Notification email doesn't look valid." };
  }

  const { error } = await supabase
    .from("store_settings")
    .update({
      shipping_uk_standard: shippingRate,
      free_shipping_threshold: threshold,
      shipping_label: label,
      delivery_days_min: daysMin,
      delivery_days_max: daysMax,
      default_carrier: carrier,
      notification_email: email || null,
      collect_phone: collectPhone,
      search_indexing: searchIndexing,
      company_name: companyName,
      company_number: companyNumber,
      company_address: companyAddress,
      vat_number: vatNumber,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (error) return { ok: false, message: error.message };

  revalidatePath("/[locale]/admin/settings", "page");
  // Page <meta robots> depends on the "Visible in Google" switch.
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved." };
}
