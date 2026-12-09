import { createClient } from "@/lib/supabase/server";
import { trackingUrlFor } from "@/lib/shipping";

export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface AdminOrderListItem {
  id: string;
  email: string;
  customerName: string | null;
  status: string;
  paymentStatus: string;
  total: number;
  currency: string;
  createdAt: string;
  itemCount: number;
  trackingNumber: string | null;
}

export interface AdminOrderFilters {
  status?: string;
  q?: string;
}

/**
 * Admin order list. `status` filters by order status (or "all"); `q`
 * matches the email, the order reference (first 8 chars of the id) or
 * the recipient's name — done in JS because the reference is a prefix of
 * a uuid, which PostgREST can't ilike directly.
 */
export async function getAdminOrders(
  filters: AdminOrderFilters = {}
): Promise<AdminOrderListItem[]> {
  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select(
      "id, email, status, payment_status, total, currency, created_at, order_items(id), shipments(tracking_number), shipping_address:shipping_address_id(full_name)"
    )
    .order("created_at", { ascending: false });

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  const { data } = await query;

  const rows = (data ?? []) as unknown as {
    id: string;
    email: string;
    status: string;
    payment_status: string;
    total: number;
    currency: string;
    created_at: string;
    order_items: { id: string }[];
    shipments: { tracking_number: string | null }[];
    shipping_address: { full_name: string | null } | null;
  }[];

  const list = rows.map((order) => ({
    id: order.id,
    email: order.email,
    customerName: order.shipping_address?.full_name ?? null,
    status: order.status,
    paymentStatus: order.payment_status,
    total: Number(order.total),
    currency: order.currency,
    createdAt: order.created_at,
    itemCount: order.order_items?.length ?? 0,
    trackingNumber: order.shipments?.[0]?.tracking_number ?? null,
  }));

  const q = filters.q?.trim().toLowerCase();
  if (!q) return list;

  return list.filter(
    (o) =>
      o.email.toLowerCase().includes(q) ||
      o.id.toLowerCase().startsWith(q.replace(/^#/, "")) ||
      (o.customerName ?? "").toLowerCase().includes(q) ||
      (o.trackingNumber ?? "").toLowerCase().includes(q)
  );
}

/** Number of orders per status, for the filter tabs and dashboard badge. */
export async function getOrderStatusCounts(): Promise<Record<string, number>> {
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("status");
  const counts: Record<string, number> = { all: 0 };
  for (const row of data ?? []) {
    counts.all += 1;
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }
  return counts;
}

export interface AdminOrderItem {
  id: string;
  productId: string | null;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface AdminOrderAddress {
  fullName: string | null;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postcode: string;
  country: string;
  phone: string | null;
}

export interface AdminShipment {
  id: string;
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  customTrackingUrl: string | null;
  status: string;
  shippedAt: string | null;
  deliveredAt: string | null;
}

export interface AdminOrderDetail {
  id: string;
  userId: string | null;
  email: string;
  locale: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  currency: string;
  createdAt: string;
  adminNote: string | null;
  items: AdminOrderItem[];
  shippingAddress: AdminOrderAddress | null;
  billingAddress: AdminOrderAddress | null;
  shipment: AdminShipment | null;
}

type AddressRow = {
  full_name: string | null;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postcode: string;
  country: string;
  phone: string | null;
};

export function mapAddress(row: AddressRow | null): AdminOrderAddress | null {
  if (!row) return null;
  return {
    fullName: row.full_name,
    line1: row.line1,
    line2: row.line2,
    city: row.city,
    region: row.region,
    postcode: row.postcode,
    country: row.country,
    phone: row.phone,
  };
}

export async function getAdminOrder(
  orderId: string
): Promise<AdminOrderDetail | null> {
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select(
      `id, user_id, email, locale, status, payment_status, subtotal, discount, shipping, total, currency, created_at, admin_note,
       order_items(id, product_id, name_snapshot, qty, unit_price),
       shipments(id, carrier, tracking_number, tracking_url, status, shipped_at, delivered_at),
       shipping_address:shipping_address_id(full_name, line1, line2, city, region, postcode, country, phone),
       billing_address:billing_address_id(full_name, line1, line2, city, region, postcode, country, phone)`
    )
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return null;

  const row = order as unknown as {
    id: string;
    user_id: string | null;
    email: string;
    locale: string | null;
    status: string;
    payment_status: string;
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
    currency: string;
    created_at: string;
    admin_note: string | null;
    order_items: { id: string; product_id: string | null; name_snapshot: string; qty: number; unit_price: number }[];
    shipments: { id: string; carrier: string | null; tracking_number: string | null; tracking_url: string | null; status: string; shipped_at: string | null; delivered_at: string | null }[];
    shipping_address: AddressRow | null;
    billing_address: AddressRow | null;
  };

  // An order normally has one shipment; if there were ever more, show the
  // most recently shipped one.
  const latest = [...(row.shipments ?? [])].sort((a, b) =>
    (b.shipped_at ?? "").localeCompare(a.shipped_at ?? "")
  )[0];

  return {
    id: row.id,
    userId: row.user_id,
    email: row.email,
    locale: row.locale ?? "en",
    status: row.status,
    paymentStatus: row.payment_status,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    shipping: Number(row.shipping),
    total: Number(row.total),
    currency: row.currency,
    createdAt: row.created_at,
    adminNote: row.admin_note,
    items: (row.order_items ?? []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      name: item.name_snapshot,
      qty: item.qty,
      unitPrice: Number(item.unit_price),
    })),
    shippingAddress: mapAddress(row.shipping_address),
    billingAddress: mapAddress(row.billing_address),
    shipment: latest
      ? {
          id: latest.id,
          carrier: latest.carrier,
          trackingNumber: latest.tracking_number,
          trackingUrl: trackingUrlFor(
            latest.carrier,
            latest.tracking_number,
            latest.tracking_url
          ),
          customTrackingUrl: latest.tracking_url,
          status: latest.status,
          shippedAt: latest.shipped_at,
          deliveredAt: latest.delivered_at,
        }
      : null,
  };
}
