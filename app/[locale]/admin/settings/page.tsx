import { Link } from "@/i18n/navigation";
import { getStoreSettings } from "@/lib/settings";
import SettingsForm from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Link href="/admin" className="text-sm text-black/60 underline">
        ← Back to admin
      </Link>

      <h1 className="mt-4 text-3xl font-semibold">Settings</h1>
      {settings.updatedAt && (
        <p className="mt-1 mb-8 text-sm text-black/50">
          Last saved {new Date(settings.updatedAt).toLocaleString("en-GB")}
        </p>
      )}

      <SettingsForm
        settings={settings}
        envAdminEmailSet={Boolean(process.env.ADMIN_EMAIL)}
      />

      <section className="mt-12 rounded-md border border-black/10 bg-black/[0.02] p-4 text-sm text-black/60">
        <h2 className="mb-2 font-medium text-black">Managed elsewhere</h2>
        <ul className="list-disc pl-5">
          <li>Payments (test / live mode, refunds) — Stripe dashboard.</li>
          <li>Email sending domain — Resend; API keys — Vercel environment variables.</li>
          <li>Delivery countries — currently UK only (set in checkout code).</li>
        </ul>
      </section>
    </div>
  );
}
