import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getAdminOrder, type AdminOrderAddress } from "@/lib/admin/orders";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/admin/order-labels";
import { getStoreSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/format";
import OrderStatusForm from "@/components/admin/OrderStatusForm";
import ShipmentForm from "@/components/admin/ShipmentForm";
import AdminNoteForm from "@/components/admin/AdminNoteForm";

const LOCALE_NAMES: Record<string, string> = {
  en: "English",
  pl: "Polish",
  es: "Spanish",
};

function AddressBlock({
  title,
  address,
}: {
  title: string;
  address: AdminOrderAddress | null;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-black/50">{title}</h3>
      {!address ? (
        <p className="text-sm text-black/40">Not provided.</p>
      ) : (
        <p className="text-sm text-black/70">
          {address.fullName && (
            <>
              <strong className="text-black">{address.fullName}</strong>
              <br />
            </>
          )}
          {address.line1}
          <br />
          {address.line2 && (
            <>
              {address.line2}
              <br />
            </>
          )}
          {address.city}
          {address.region ? `, ${address.region}` : ""}
          <br />
          {address.postcode}
          <br />
          {address.country}
          {address.phone && (
            <>
              <br />
              {address.phone}
            </>
          )}
        </p>
      )}
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-md border border-black/10 p-4">
      <h2 className="mb-3 text-sm font-medium text-black/50">{title}</h2>
      {children}
    </section>
  );
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, settings] = await Promise.all([
    getAdminOrder(id),
    getStoreSettings(),
  ]);

  if (!order) {
    notFound();
  }

  const customerKey = encodeURIComponent(order.email.toLowerCase());

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Link href="/admin/orders" className="text-sm text-black/60 underline">
        ← Back to orders
      </Link>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl font-semibold">
          Order #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <span className="text-sm text-black/50">
          {new Date(order.createdAt).toLocaleString("en-GB")}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
        <span
          className={`rounded-full px-2 py-0.5 text-xs ${
            STATUS_STYLES[order.status] ?? "bg-black/5"
          }`}
        >
          {STATUS_LABELS[order.status] ?? order.status}
        </span>
        <Link
          href={`/admin/customers/${customerKey}`}
          className="text-black/70 underline"
        >
          {order.email}
        </Link>
        <span className="text-black/40">
          Language: {LOCALE_NAMES[order.locale] ?? order.locale}
        </span>
      </div>

      <Panel title="Shipping">
        <div className="grid gap-6 sm:grid-cols-[1fr_1.4fr]">
          <AddressBlock title="Deliver to" address={order.shippingAddress} />
          <ShipmentForm
            orderId={order.id}
            orderStatus={order.status}
            defaultCarrier={settings.defaultCarrier}
            customTrackingUrl={order.shipment?.customTrackingUrl ?? null}
            shipment={
              order.shipment
                ? {
                    carrier: order.shipment.carrier,
                    trackingNumber: order.shipment.trackingNumber,
                    trackingUrl: order.shipment.trackingUrl,
                    shippedAt: order.shipment.shippedAt,
                    deliveredAt: order.shipment.deliveredAt,
                  }
                : null
            }
          />
        </div>
      </Panel>

      <Panel title="Status">
        <OrderStatusForm orderId={order.id} currentStatus={order.status} />
        <p className="mt-2 text-xs text-black/40">
          Payment status: {order.paymentStatus}. Setting “Refunded” only
          records the refund and emails the customer — refund the money
          itself in the Stripe dashboard.
        </p>
      </Panel>

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-medium">Items</h2>
        <table className="w-full text-left text-sm">
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-t border-black/10">
                <td className="py-2 text-black/70">
                  {item.productId ? (
                    <Link
                      href={`/admin/products/${item.productId}`}
                      className="underline"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    item.name
                  )}{" "}
                  × {item.qty}
                </td>
                <td className="py-2 text-right text-black/70">
                  {formatMoney(item.unitPrice * item.qty, order.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 ml-auto max-w-xs text-sm">
          <div className="flex justify-between py-1">
            <span className="text-black/50">Subtotal</span>
            <span>{formatMoney(order.subtotal, order.currency)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between py-1">
              <span className="text-black/50">Discount</span>
              <span>-{formatMoney(order.discount, order.currency)}</span>
            </div>
          )}
          <div className="flex justify-between py-1">
            <span className="text-black/50">Shipping</span>
            <span>{formatMoney(order.shipping, order.currency)}</span>
          </div>
          <div className="flex justify-between border-t border-black/10 py-1 pt-2 font-semibold">
            <span>Total</span>
            <span>{formatMoney(order.total, order.currency)}</span>
          </div>
        </div>
      </div>

      {order.billingAddress && (
        <div className="mt-10">
          <AddressBlock title="Billing address" address={order.billingAddress} />
        </div>
      )}

      <Panel title="Internal note">
        <AdminNoteForm orderId={order.id} initialNote={order.adminNote} />
      </Panel>
    </div>
  );
}
