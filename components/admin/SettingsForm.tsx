"use client";

import { useActionState } from "react";
import {
  updateStoreSettings,
  type SettingsFormState,
} from "@/app/[locale]/admin/settings/actions";
import { CARRIERS } from "@/lib/shipping";
import type { StoreSettings } from "@/lib/settings";

const inputClass = "rounded-md border border-black/15 px-3 py-2";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-xs text-black/50">{hint}</span>}
    </label>
  );
}

export default function SettingsForm({
  settings,
  envAdminEmailSet,
}: {
  settings: StoreSettings;
  envAdminEmailSet: boolean;
}) {
  const [state, formAction, isPending] = useActionState<
    SettingsFormState,
    FormData
  >(updateStoreSettings, { ok: true });

  return (
    <form action={formAction} className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Shipping (UK)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Delivery price (£)"
            hint="Charged at checkout. 0 = free delivery."
          >
            <input
              name="shipping_uk_standard"
              inputMode="decimal"
              defaultValue={settings.shippingUkStandard.toFixed(2)}
              className={inputClass}
              required
            />
          </Field>
          <Field
            label="Free delivery from (£)"
            hint="Orders at or above this subtotal ship free. Leave empty to turn off."
          >
            <input
              name="free_shipping_threshold"
              inputMode="decimal"
              defaultValue={
                settings.freeShippingThreshold != null
                  ? settings.freeShippingThreshold.toFixed(2)
                  : ""
              }
              className={inputClass}
            />
          </Field>
          <Field
            label="Delivery name shown at checkout"
            hint="e.g. UK Standard Delivery, Royal Mail Tracked 48"
          >
            <input
              name="shipping_label"
              defaultValue={settings.shippingLabel}
              maxLength={80}
              className={inputClass}
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Delivery time — from (working days)">
              <input
                name="delivery_days_min"
                type="number"
                min={0}
                max={60}
                defaultValue={settings.deliveryDaysMin}
                className={inputClass}
              />
            </Field>
            <Field label="to (working days)" hint="0 / 0 = don't show an estimate">
              <input
                name="delivery_days_max"
                type="number"
                min={0}
                max={60}
                defaultValue={settings.deliveryDaysMax}
                className={inputClass}
              />
            </Field>
          </div>
          <Field
            label="Default carrier"
            hint="Pre-selected when you mark an order as shipped."
          >
            <select
              name="default_carrier"
              defaultValue={settings.defaultCarrier}
              className={inputClass}
            >
              {CARRIERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2 self-center text-sm">
            <input
              type="checkbox"
              name="collect_phone"
              defaultChecked={settings.collectPhone}
            />
            <span>
              Ask for a phone number at checkout
              <span className="block text-xs text-black/50">
                Couriers often need it for delivery updates.
              </span>
            </span>
          </label>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Company details</h2>
        <p className="-mt-2 text-sm text-black/60">
          Shown in the footer, Terms &amp; Conditions and Privacy Policy. UK
          law requires an online shop to show who runs it. Fill in before
          turning on Google.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Legal name of the business" hint="e.g. WAYRA Ltd, or your full name if a sole trader">
            <input name="company_name" defaultValue={settings.companyName ?? ""} maxLength={160} className={inputClass} />
          </Field>
          <Field label="Company number (Companies House)" hint="Leave empty if a sole trader">
            <input name="company_number" defaultValue={settings.companyNumber ?? ""} maxLength={40} className={inputClass} />
          </Field>
          <Field label="Registered / business address" hint="One line, e.g. 1 High Street, Stockton-on-Tees, TS18 1AA">
            <input name="company_address" defaultValue={settings.companyAddress ?? ""} maxLength={400} className={inputClass} />
          </Field>
          <Field label="VAT number" hint="Leave empty if not VAT-registered">
            <input name="vat_number" defaultValue={settings.vatNumber ?? ""} maxLength={40} className={inputClass} />
          </Field>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Google</h2>
        <label className="flex items-start gap-3 rounded-md border border-black/10 p-4 text-sm">
          <input
            type="checkbox"
            name="search_indexing"
            defaultChecked={settings.searchIndexing}
            className="mt-1"
          />
          <span>
            <span className="font-medium">Visible in Google (search indexing)</span>
            <span className="mt-1 block text-black/60">
              Leave OFF until launch — while off, Google and other search
              engines are asked not to index the site. Turn ON when real
              products are live and the wayra.life domain is connected.
            </span>
            <span
              className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs ${
                settings.searchIndexing
                  ? "bg-green-100 text-green-900"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {settings.searchIndexing ? "Currently: visible" : "Currently: hidden"}
            </span>
          </span>
        </label>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Notifications</h2>
        <Field
          label="Send shop notifications to"
          hint={
            envAdminEmailSet
              ? "New orders and contact form messages. Leave empty to use the ADMIN_EMAIL set in Vercel."
              : "New orders and contact form messages."
          }
        >
          <input
            name="notification_email"
            type="email"
            defaultValue={settings.notificationEmail ?? ""}
            placeholder="info@wayra.life"
            className={`${inputClass} max-w-md`}
          />
        </Field>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-black px-5 py-2 text-sm text-white disabled:opacity-40"
        >
          {isPending ? "Saving…" : "Save settings"}
        </button>
        {state.message && (
          <span
            className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}
          >
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
