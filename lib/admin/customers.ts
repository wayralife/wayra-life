import { createClient } from "@/lib/supabase/server";
import { mapAddress, type AdminOrderAddress } from "@/lib/admin/orders";

/**
 * "Customers" are everyone who has either an account (profiles) or has
 * placed an order as a guest. They're grouped by lower-cased email, which
 * is the one thing both have in common.
 */
export interface AdminCustomerListItem {
  key: string; // lower-cased email, used in the URL
  email: string;
  name: string | null;
  hasAccount: boolean;
  role: string | null;
  orderCount: number;
  totalSpent: number; // paid orders only, GBP
  lastOrderAt: string | null;
  joinedAt: string;
}

type ProfileRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  preferred_locale: string;
  created_at: string;
};

type OrderRow = {
  id: string;
  email: string;
  user_id: string | null;
  status: string;
  payment_status: string;
  total: number;
  currency: string;
  created_at: string;
  shipping_address: { full_name: string | null } | null;
};

export async function getAdminCustomers(
  search?: string
): Promise<AdminCustomerListItem[]> {
  const supabase = await createClient();

  const [{ data: profiles }, { data: orders }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, role, preferred_locale, created_at"),
    supabase
      .from("orders")
      .select(
        "id, email, user_id, status, payment_status, total, currency, created_at, shipping_address:shipping_address_id(full_name)"
      ),
  ]);

  const byKey = new Map<string, AdminCustomerListItem>();

  for (const p of (profiles ?? []) as ProfileRow[]) {
    const key = p.email.toLowerCase();
    byKey.set(key, {
      key,
      email: p.email,
      name: p.full_name,
      hasAccount: true,
      role: p.role,
      orderCount: 0,
      totalSpent: 0,
      lastOrderAt: null,
      joinedAt: p.created_at,
    });
  }

  for (const o of (orders ?? []) as unknown as OrderRow[]) {
    const key = o.email.toLowerCase();
    let c = byKey.get(key);
    if (!c) {
      c = {
        key,
        email: o.email,
        name: null,
        hasAccount: false,
        role: null,
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: null,
        joinedAt: o.created_at,
      };
      byKey.set(key, c);
    }
    c.orderCount += 1;
    if (o.payment_status === "paid") c.totalSpent += Number(o.total);
    if (!c.lastOrderAt || o.created_at > c.lastOrderAt) c.lastOrderAt = o.created_at;
    if (o.created_at < c.joinedAt) c.joinedAt = o.created_at;
    if (!c.name && o.shipping_address?.full_name) c.name = o.shipping_address.full_name;
  }

  let list = [...byKey.values()];

  const q = search?.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (c) => c.key.includes(q) || (c.name ?? "").toLowerCase().includes(q)
    );
  }

  // Most recent activity first.
  return list.sort((a, b) =>
    (b.lastOrderAt ?? b.joinedAt).localeCompare(a.lastOrderAt ?? a.joinedAt)
  );
}

export interface AdminCustomerDetail {
  email: string;
  name: string | null;
  profile: {
    id: string;
    role: string;
    preferredLocale: string;
    createdAt: string;
  } | null;
  orders: {
    id: string;
    status: string;
    paymentStatus: string;
    total: number;
    currency: string;
    createdAt: string;
  }[];
  totalSpent: number;
  addresses: AdminOrderAddress[];
  tickets: {
    id: string;
    subject: string;
    message: string | null;
    status: string;
    createdAt: string;
  }[];
}

export async function getAdminCustomer(
  key: string
): Promise<AdminCustomerDetail | null> {
  const email = key.trim().toLowerCase();
  if (!email.includes("@")) return null;

  // Exact, case-insensitive match: escape ilike wildcards (`_` is common
  // in email addresses).
  const pattern = email.replace(/[\\%_]/g, "\\$&");

  const supabase = await createClient();

  const [{ data: profile }, { data: orders }, { data: tickets }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, role, preferred_locale, created_at")
        .ilike("email", pattern)
        .maybeSingle(),
      supabase
        .from("orders")
        .select(
          "id, status, payment_status, total, currency, created_at, shipping_address:shipping_address_id(full_name, line1, line2, city, region, postcode, country, phone)"
        )
        .ilike("email", pattern)
        .order("created_at", { ascending: false }),
      supabase
        .from("support_tickets")
        .select("id, subject, message, status, created_at")
        .ilike("email", pattern)
        .order("created_at", { ascending: false }),
    ]);

  if (!profile && (!orders || orders.length === 0) && (!tickets || tickets.length === 0)) {
    return null;
  }

  type DetailOrderRow = {
    id: string;
    status: string;
    payment_status: string;
    total: number;
    currency: string;
    created_at: string;
    shipping_address: Parameters<typeof mapAddress>[0];
  };
  const orderRows = (orders ?? []) as unknown as DetailOrderRow[];

  // Distinct delivery addresses this customer has used, newest first.
  const seen = new Set<string>();
  const addresses: AdminOrderAddress[] = [];
  for (const o of orderRows) {
    const a = mapAddress(o.shipping_address);
    if (!a) continue;
    const sig = [a.line1, a.postcode, a.country].join("|").toLowerCase();
    if (seen.has(sig)) continue;
    seen.add(sig);
    addresses.push(a);
  }

  return {
    email: profile?.email ?? email,
    name: profile?.full_name ?? addresses[0]?.fullName ?? null,
    profile: profile
      ? {
          id: profile.id,
          role: profile.role,
          preferredLocale: profile.preferred_locale,
          createdAt: profile.created_at,
        }
      : null,
    orders: orderRows.map((o) => ({
      id: o.id,
      status: o.status,
      paymentStatus: o.payment_status,
      total: Number(o.total),
      currency: o.currency,
      createdAt: o.created_at,
    })),
    totalSpent: orderRows
      .filter((o) => o.payment_status === "paid")
      .reduce((sum, o) => sum + Number(o.total), 0),
    addresses,
    tickets: (tickets ?? []).map((t) => ({
      id: t.id,
      subject: t.subject,
      message: t.message,
      status: t.status,
      createdAt: t.created_at,
    })),
  };
}
