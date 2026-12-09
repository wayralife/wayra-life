"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { shipOrder } from "@/app/[locale]/admin/orders/actions";
import { CARRIERS } from "@/lib/shipping";

interface ExistingShipment {
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
}

export default function ShipmentForm({
  orderId,
  orderStatus,
  defaultCarrier,
  shipment,
  customTrackingUrl,
}: {
  orderId: string;
  orderStatus: string;
  defaultCarrier: string;
  shipment: ExistingShipment | null;
  customTrackingUrl: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(!shipment);
  const [carrier, setCarrier] = useState(
    shipment?.carrier ?? defaultCarrier ?? "Royal Mail"
  );
  const [trackingNumber, setTrackingNumber] = useState(
    shipment?.trackingNumber ?? ""
  );
  const [trackingUrl, setTrackingUrl] = useState(customTrackingUrl ?? "");
  const [notify, setNotify] = useState(!shipment);
  const [message, setMessage] = useState<string | null>(null);

  const blocked = orderStatus === "cancelled" || orderStatus === "refunded";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      notify &&
      !confirm(
        shipment
          ? "Save the tracking details and email the customer again?"
          : "Mark this order as shipped and email the customer?"
      )
    ) {
      return;
    }
    setMessage(null);
    startTransition(async () => {
      const result = await shipOrder(orderId, {
        carrier,
        trackingNumber,
        trackingUrl: carrier === "Other" ? trackingUrl : "",
        notifyCustomer: notify,
      });
      if (result.ok) {
        setMessage(notify ? "Saved — customer emailed." : "Saved.");
        setEditing(false);
        router.refresh();
      } else {
        setMessage(`Error: ${result.message}`);
      }
    });
  }

  if (blocked && !shipment) {
    return (
      <p className="text-sm text-black/50">
        This order is {orderStatus} — nothing to ship.
      </p>
    );
  }

  if (shipment && !editing) {
    return (
      <div className="text-sm">
        <dl className="grid grid-cols-[8rem_1fr] gap-y-1">
          <dt className="text-black/50">Carrier</dt>
          <dd>{shipment.carrier ?? "—"}</dd>
          <dt className="text-black/50">Tracking no.</dt>
          <dd className="font-mono">{shipment.trackingNumber || "—"}</dd>
          <dt className="text-black/50">Shipped</dt>
          <dd>
            {shipment.shippedAt
              ? new Date(shipment.shippedAt).toLocaleString("en-GB")
              : "—"}
          </dd>
          <dt className="text-black/50">Delivered</dt>
          <dd>
            {shipment.deliveredAt
              ? new Date(shipment.deliveredAt).toLocaleString("en-GB")
              : "Not yet"}
          </dd>
        </dl>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {shipment.trackingUrl && (
            <a
              href={shipment.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-black/15 px-3 py-1.5 hover:border-black/40"
            >
              Open tracking ↗
            </a>
          )}
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-md border border-black/15 px-3 py-1.5 hover:border-black/40"
          >
            Edit tracking
          </button>
          {message && <span className="text-black/50">{message}</span>}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-sm">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-black/50">Carrier</span>
          <select
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            className="rounded-md border border-black/15 px-3 py-2"
          >
            {CARRIERS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-black/50">Tracking number (optional)</span>
          <input
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="e.g. AB123456789GB"
            maxLength={100}
            className="rounded-md border border-black/15 px-3 py-2 font-mono"
          />
        </label>
      </div>
      {carrier === "Other" && (
        <label className="flex flex-col gap-1">
          <span className="text-black/50">Tracking link (optional)</span>
          <input
            type="url"
            value={trackingUrl}
            onChange={(e) => setTrackingUrl(e.target.value)}
            placeholder="https://…"
            className="rounded-md border border-black/15 px-3 py-2"
          />
        </label>
      )}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={notify}
          onChange={(e) => setNotify(e.target.checked)}
        />
        <span>Email the customer a shipping notification with tracking</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-black px-4 py-2 text-white disabled:opacity-40"
        >
          {isPending
            ? "Saving…"
            : shipment
              ? "Save tracking"
              : "Mark as shipped"}
        </button>
        {shipment && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-black/60 underline"
          >
            Cancel
          </button>
        )}
        {message && <span className="text-black/50">{message}</span>}
      </div>
    </form>
  );
}
