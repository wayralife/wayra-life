import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLowStockProducts } from "@/lib/admin/products";
import { getOrderStatusCounts } from "@/lib/admin/orders";

const MANAGEMENT_LINKS = [
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/content/home", label: "Home page content" },
  { href: "/admin/content/home-story", label: "Home page — Pomaire pottery story" },
  { href: "/admin/content/home-story-textiles", label: "Home page — textiles story" },
  { href: "/admin/content/home-story-mapuche", label: "Home page — Mapuche story" },
  { href: "/admin/content/our-story", label: "Our Story content" },
  { href: "/admin/stats", label: "Statistics" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminPage() {
  const supabase = await createClient();
  const [{ data: tickets }, lowStockProducts, orderCounts] = await Promise.all([
    supabase
      .from("support_tickets")
      .select("id, name, email, subject, message, status, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
    getLowStockProducts(),
    getOrderStatusCounts(),
  ]);
  const toShip = orderCounts.processing ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold">Admin</h1>

      {toShip > 0 && (
        <Link
          href="/admin/orders?status=processing"
          className="mt-8 flex items-center justify-between rounded-md border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900 hover:border-blue-500"
        >
          <span className="font-semibold">
            📦 {toShip} {toShip === 1 ? "order" : "orders"} waiting to be shipped
          </span>
          <span className="underline">View →</span>
        </Link>
      )}

      {lowStockProducts.length > 0 && (
        <section className="mt-8 rounded-md border border-amber-300 bg-amber-50 p-4">
          <h2 className="mb-3 text-sm font-semibold text-amber-900">
            ⚠ Low stock — {lowStockProducts.length}{" "}
            {lowStockProducts.length === 1 ? "product needs" : "products need"}{" "}
            reordering
          </h2>
          <ul className="flex flex-col gap-2">
            {lowStockProducts.map((product) => (
              <li
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <Link
                  href={`/admin/products/${product.id}`}
                  className="font-medium text-amber-900 underline"
                >
                  {product.name}
                </Link>
                <span className="text-amber-800">
                  {product.stockQty} left (SKU {product.sku}, alert at{" "}
                  {product.lowStockThreshold})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-medium">Zarządzanie</h2>
        <div className="grid grid-cols-2 gap-3">
          {MANAGEMENT_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md border border-black/10 p-4 transition hover:border-black/30 hover:shadow-sm"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-medium">Recent support messages</h2>
        {!tickets || tickets.length === 0 ? (
          <p className="text-black/50">No messages yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                className="rounded-md border border-black/10 p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium">
                    {ticket.name} — {ticket.email}
                  </span>
                  <span className="text-xs text-black/40">
                    {new Date(ticket.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-black/70">
                  {ticket.message}
                </p>
                <span className="mt-2 inline-block rounded-full bg-black/5 px-2 py-0.5 text-xs text-black/50">
                  {ticket.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}