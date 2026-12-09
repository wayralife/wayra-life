import { Link } from "@/i18n/navigation";
import { getAdminCustomers } from "@/lib/admin/customers";
import { formatGBP } from "@/lib/format";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q: rawQ } = await searchParams;
  const q = (rawQ ?? "").slice(0, 100);
  const customers = await getAdminCustomers(q);

  const withOrders = customers.filter((c) => c.orderCount > 0).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <Link href="/admin" className="text-sm text-black/60 underline">
        ← Back to admin
      </Link>

      <h1 className="mt-4 text-3xl font-semibold">Customers</h1>
      <p className="mt-1 mb-6 text-sm text-black/50">
        {customers.length} {customers.length === 1 ? "person" : "people"} —
        accounts and guest buyers, matched by email. {withOrders} have
        ordered.
      </p>

      <form method="get" className="mb-6 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by email or name"
          className="w-full max-w-md rounded-md border border-black/15 px-3 py-2 text-sm"
        />
        <button className="rounded-md bg-black px-4 py-2 text-sm text-white">
          Search
        </button>
        {q && (
          <Link
            href="/admin/customers"
            className="self-center text-sm text-black/60 underline"
          >
            Clear
          </Link>
        )}
      </form>

      {customers.length === 0 ? (
        <p className="text-black/50">
          {q ? "No customers match." : "No customers yet."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-black/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/[0.03] text-xs uppercase text-black/50">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Spent</th>
                <th className="px-4 py-3">Last order</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c.key}
                  className="border-t border-black/10 hover:bg-black/[0.02]"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/customers/${encodeURIComponent(c.key)}`}
                      className="font-medium underline"
                    >
                      {c.name || c.email}
                    </Link>
                    {c.name && (
                      <div className="text-xs text-black/50">{c.email}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs text-black/60">
                      {c.role === "admin"
                        ? "Admin"
                        : c.hasAccount
                          ? "Account"
                          : "Guest"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-black/70">{c.orderCount}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatGBP(c.totalSpent)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-black/50">
                    {c.lastOrderAt
                      ? new Date(c.lastOrderAt).toLocaleDateString("en-GB")
                      : "—"}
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
