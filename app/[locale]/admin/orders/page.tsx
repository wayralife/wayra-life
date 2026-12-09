import { Link } from "@/i18n/navigation";
import { getAdminOrders, getOrderStatusCounts } from "@/lib/admin/orders";
import { formatMoney } from "@/lib/format";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/admin/order-labels";

const TABS = [
  { value: "all", label: "All" },
  { value: "processing", label: "To ship" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "pending", label: "Pending" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

function tabHref(status: string, q: string) {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `/admin/orders?${qs}` : "/admin/orders";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status: rawStatus, q: rawQ } = await searchParams;
  const status = TABS.some((t) => t.value === rawStatus) ? rawStatus! : "all";
  const q = (rawQ ?? "").slice(0, 100);

  const [orders, counts] = await Promise.all([
    getAdminOrders({ status, q }),
    getOrderStatusCounts(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <Link href="/admin" className="text-sm text-black/60 underline">
        ← Back to admin
      </Link>

      <h1 className="mt-4 mb-6 text-3xl font-semibold">Orders</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = tab.value === status;
          const count = counts[tab.value] ?? 0;
          return (
            <Link
              key={tab.value}
              href={tabHref(tab.value, q)}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                active
                  ? "border-black bg-black text-white"
                  : "border-black/15 hover:border-black/40"
              }`}
            >
              {tab.label}
              <span className={active ? "ml-1.5 text-white/70" : "ml-1.5 text-black/40"}>
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      <form method="get" className="mb-6 flex gap-2">
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by email, name, order ref or tracking no."
          className="w-full max-w-md rounded-md border border-black/15 px-3 py-2 text-sm"
        />
        <button className="rounded-md bg-black px-4 py-2 text-sm text-white">
          Search
        </button>
        {q && (
          <Link
            href={tabHref(status, "")}
            className="self-center text-sm text-black/60 underline"
          >
            Clear
          </Link>
        )}
      </form>

      {orders.length === 0 ? (
        <p className="text-black/50">
          {q || status !== "all" ? "No orders match." : "No orders yet."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-black/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/[0.03] text-xs uppercase text-black/50">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-black/10 hover:bg-black/[0.02]"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium underline"
                    >
                      {order.id.slice(0, 8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-black/70">
                    {order.customerName && (
                      <div className="text-black">{order.customerName}</div>
                    )}
                    <div className="text-xs">{order.email}</div>
                  </td>
                  <td className="px-4 py-3 text-black/70">{order.itemCount}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        STATUS_STYLES[order.status] ?? "bg-black/5"
                      }`}
                    >
                      {STATUS_LABELS[order.status] ?? order.status}
                    </span>
                    {order.trackingNumber && (
                      <div className="mt-1 font-mono text-xs text-black/40">
                        {order.trackingNumber}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-black/70">{order.paymentStatus}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatMoney(order.total, order.currency)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-black/50">
                    {new Date(order.createdAt).toLocaleDateString("en-GB")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
