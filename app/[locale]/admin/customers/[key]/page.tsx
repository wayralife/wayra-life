import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getAdminCustomer } from "@/lib/admin/customers";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/admin/order-labels";
import { formatGBP, formatMoney } from "@/lib/format";

const LOCALE_NAMES: Record<string, string> = {
  en: "English",
  pl: "Polish",
  es: "Spanish",
};

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  let decoded: string;
  try {
    decoded = decodeURIComponent(key);
  } catch {
    notFound();
  }
  const customer = await getAdminCustomer(decoded);

  if (!customer) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Link href="/admin/customers" className="text-sm text-black/60 underline">
        ← Back to customers
      </Link>

      <h1 className="mt-4 text-3xl font-semibold">
        {customer.name || customer.email}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-black/60">
        <a href={`mailto:${customer.email}`} className="underline">
          {customer.email}
        </a>
        <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs">
          {customer.profile
            ? customer.profile.role === "admin"
              ? "Admin account"
              : "Customer account"
            : "Guest (no account)"}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-md border border-black/10 p-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-black/50">Orders</dt>
          <dd className="mt-1 text-lg font-medium">{customer.orders.length}</dd>
        </div>
        <div>
          <dt className="text-black/50">Total spent</dt>
          <dd className="mt-1 text-lg font-medium">
            {formatGBP(customer.totalSpent)}
          </dd>
        </div>
        <div>
          <dt className="text-black/50">Language</dt>
          <dd className="mt-1">
            {customer.profile
              ? (LOCALE_NAMES[customer.profile.preferredLocale] ??
                customer.profile.preferredLocale)
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-black/50">
            {customer.profile ? "Account since" : "First seen"}
          </dt>
          <dd className="mt-1">
            {customer.profile
              ? new Date(customer.profile.createdAt).toLocaleDateString("en-GB")
              : customer.orders.length > 0
                ? new Date(
                    customer.orders[customer.orders.length - 1].createdAt
                  ).toLocaleDateString("en-GB")
                : "—"}
          </dd>
        </div>
      </dl>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-medium">Orders</h2>
        {customer.orders.length === 0 ? (
          <p className="text-sm text-black/50">No orders yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <tbody>
              {customer.orders.map((o) => (
                <tr key={o.id} className="border-t border-black/10">
                  <td className="py-2">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-medium underline"
                    >
                      {o.id.slice(0, 8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="py-2 text-black/50">
                    {new Date(o.createdAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        STATUS_STYLES[o.status] ?? "bg-black/5"
                      }`}
                    >
                      {STATUS_LABELS[o.status] ?? o.status}
                    </span>
                  </td>
                  <td className="py-2 text-right">
                    {formatMoney(o.total, o.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-medium">Delivery addresses</h2>
        {customer.addresses.length === 0 ? (
          <p className="text-sm text-black/50">None recorded.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {customer.addresses.map((a, i) => (
              <p
                key={i}
                className="rounded-md border border-black/10 p-3 text-sm text-black/70"
              >
                {a.fullName && (
                  <>
                    <strong className="text-black">{a.fullName}</strong>
                    <br />
                  </>
                )}
                {a.line1}
                <br />
                {a.line2 && (
                  <>
                    {a.line2}
                    <br />
                  </>
                )}
                {a.city} {a.postcode}
                <br />
                {a.country}
                {a.phone && (
                  <>
                    <br />
                    {a.phone}
                  </>
                )}
              </p>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-medium">Messages</h2>
        {customer.tickets.length === 0 ? (
          <p className="text-sm text-black/50">No contact form messages.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {customer.tickets.map((t) => (
              <li key={t.id} className="rounded-md border border-black/10 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium">{t.subject}</span>
                  <span className="text-xs text-black/40">
                    {new Date(t.createdAt).toLocaleString("en-GB")} · {t.status}
                  </span>
                </div>
                {t.message && (
                  <p className="mt-2 whitespace-pre-line text-sm text-black/70">
                    {t.message}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
