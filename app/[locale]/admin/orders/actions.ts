"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { sendEmail } from "@/lib/email";
import { orderShippedEmail, orderRefundedEmail } from "@/lib/email-templates";
import { ORDER_STATUSES } from "@/lib/admin/orders";
import { CARRIERS, trackingUrlFor } from "@/lib/shipping";

type ActionResult = { ok: boolean; message?: string };

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>;

function revalidateOrders() {
  revalidatePath("/[locale]/admin", "page");
  revalidatePath("/[locale]/admin/orders", "page");
  revalidatePath("/[locale]/admin/orders/[id]", "page");
  revalidatePath("/[locale]/admin/customers", "page");
  revalidatePath("/[locale]/admin/customers/[key]", "page");
  revalidatePath("/[locale]/admin/stats", "page");
  revalidatePath("/[locale]/account", "page");
}

async function getAdmin(): Promise<AdminClient | null> {
  try {
    return await requireAdmin();
  } catch {
    return null;
  }
}

async function loadOrder(supabase: AdminClient, orderId: string) {
  const { data } = await supabase
    .from("orders")
    .select("id, email, locale, status, total, currency")
    .eq("id", orderId)
    .maybeSingle();
  return data;
}

async function latestShipment(supabase: AdminClient, orderId: string) {
  const { data } = await supabase
    .from("shipments")
    .select("id, carrier, tracking_number, tracking_url")
    .eq("order_id", orderId)
    .order("shipped_at", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  return data;
}

async function emailShipped(
  supabase: AdminClient,
  order: { id: string; email: string; locale: string | null }
) {
  const shipment = await latestShipment(supabase, order.id);
  const { subject, html } = orderShippedEmail(
    order.locale ?? "en",
    order.id,
    shipment
      ? {
          carrier: shipment.carrier,
          trackingNumber: shipment.tracking_number,
          trackingUrl: trackingUrlFor(
            shipment.carrier,
            shipment.tracking_number,
            shipment.tracking_url
          ),
        }
      : null
  );
  await sendEmail({ to: order.email, subject, html });
}

/**
 * Updates an order's status from the dropdown. On a transition to
 * "shipped" or "refunded" the customer is emailed (best-effort — sendEmail
 * never throws) in the language they checked out in. Refunding also marks
 * payment_status as refunded. Note: this only records the refund — the
 * money itself must be refunded in the Stripe dashboard.
 */
export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<ActionResult> {
  const supabase = await getAdmin();
  if (!supabase) return { ok: false, message: "not_authorized" };

  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    return { ok: false, message: "invalid_status" };
  }

  const order = await loadOrder(supabase, orderId);
  if (!order) return { ok: false, message: "not_found" };

  const update: { status: string; payment_status?: string } = { status };
  if (status === "refunded") update.payment_status = "refunded";

  const { error } = await supabase.from("orders").update(update).eq("id", orderId);
  if (error) return { ok: false, message: error.message };

  if (status === "delivered") {
    await supabase
      .from("shipments")
      .update({ status: "delivered", delivered_at: new Date().toISOString() })
      .eq("order_id", orderId)
      .is("delivered_at", null);
  }

  if (status !== order.status) {
    if (status === "shipped") {
      await emailShipped(supabase, order);
    } else if (status === "refunded") {
      const { subject, html } = orderRefundedEmail(
        order.locale ?? "en",
        order.id,
        Number(order.total),
        order.currency
      );
      await sendEmail({ to: order.email, subject, html });
    }
  }

  revalidateOrders();
  return { ok: true };
}

export interface ShipOrderInput {
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
  notifyCustomer: boolean;
}

function validateShipment(input: ShipOrderInput): string | null {
  if (!CARRIERS.includes(input.carrier as (typeof CARRIERS)[number])) {
    return "invalid_carrier";
  }
  if (input.trackingNumber.length > 100) return "tracking_number_too_long";
  if (input.trackingUrl && !/^https?:\/\//i.test(input.trackingUrl)) {
    return "tracking_url_must_start_with_http";
  }
  return null;
}

/**
 * Records the parcel (carrier + tracking number), sets the order to
 * "shipped" and, if asked, emails the customer a tracking link. If the
 * order already has a shipment, it is updated instead of duplicated.
 */
export async function shipOrder(
  orderId: string,
  input: ShipOrderInput
): Promise<ActionResult> {
  const supabase = await getAdmin();
  if (!supabase) return { ok: false, message: "not_authorized" };

  const clean: ShipOrderInput = {
    carrier: input.carrier.trim(),
    trackingNumber: input.trackingNumber.trim(),
    trackingUrl: input.trackingUrl.trim(),
    notifyCustomer: input.notifyCustomer,
  };
  const invalid = validateShipment(clean);
  if (invalid) return { ok: false, message: invalid };

  const order = await loadOrder(supabase, orderId);
  if (!order) return { ok: false, message: "not_found" };
  if (order.status === "cancelled" || order.status === "refunded") {
    return { ok: false, message: "order_is_" + order.status };
  }

  const fields = {
    carrier: clean.carrier,
    tracking_number: clean.trackingNumber || null,
    tracking_url: clean.trackingUrl || null,
  };

  const existing = await latestShipment(supabase, orderId);
  const { error: shipmentError } = existing
    ? await supabase.from("shipments").update(fields).eq("id", existing.id)
    : await supabase.from("shipments").insert({
        ...fields,
        order_id: orderId,
        status: "shipped",
        shipped_at: new Date().toISOString(),
      });
  if (shipmentError) return { ok: false, message: shipmentError.message };

  if (order.status !== "shipped" && order.status !== "delivered") {
    const { error } = await supabase
      .from("orders")
      .update({ status: "shipped" })
      .eq("id", orderId);
    if (error) return { ok: false, message: error.message };
  }

  if (clean.notifyCustomer) {
    await emailShipped(supabase, order);
  }

  revalidateOrders();
  return { ok: true };
}

export async function saveAdminNote(
  orderId: string,
  note: string
): Promise<ActionResult> {
  const supabase = await getAdmin();
  if (!supabase) return { ok: false, message: "not_authorized" };
  if (note.length > 5000) return { ok: false, message: "note_too_long" };

  const { error } = await supabase
    .from("orders")
    .update({ admin_note: note.trim() || null })
    .eq("id", orderId);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/[locale]/admin/orders/[id]", "page");
  return { ok: true };
}
