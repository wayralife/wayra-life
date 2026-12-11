"use server";

import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email";
import { getStoreSettings } from "@/lib/settings";
import {
  supportTicketAdminNotification,
  supportTicketCustomerAck,
} from "@/lib/email-templates";
import {
  SUPPORT_TOPICS,
  SUPPORT_TOPIC_NAMES,
  MESSAGE_MIN_LENGTH,
  type SupportTopic,
} from "@/lib/support-topics";

export interface SupportFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

/** Faster than this after the page loaded = almost certainly a bot. */
const MIN_FILL_MS = 4000;
/** More links than this in one message = spam. */
const MAX_LINKS = 2;

const field = (formData: FormData, name: string, max = 200) =>
  String(formData.get(name) ?? "")
    .trim()
    .slice(0, max);

export async function submitSupportTicket(
  _prevState: SupportFormState,
  formData: FormData
): Promise<SupportFormState> {
  // --- Spam checks. Bots get a fake "success" so they learn nothing, and
  // nothing is saved or emailed.
  const honeypot = field(formData, "company_website");
  const renderedAt = Number(formData.get("rendered_at"));
  const tooFast =
    !Number.isFinite(renderedAt) || Date.now() - renderedAt < MIN_FILL_MS;
  if (honeypot || tooFast) {
    return { status: "success" };
  }

  const firstName = field(formData, "first_name", 80);
  const lastName = field(formData, "last_name", 80);
  const email = field(formData, "email", 200);
  const phone = field(formData, "phone", 40);
  const topicRaw = field(formData, "topic", 40);
  const orderNumber = field(formData, "order_number", 40);
  const message = field(formData, "message", 5000);
  const consent = formData.get("consent") === "on";
  const locale = field(formData, "locale", 5) || "en";

  const topic = (SUPPORT_TOPICS as readonly string[]).includes(topicRaw)
    ? (topicRaw as SupportTopic)
    : null;

  if (!firstName || !lastName || !email || !message || !topic || !consent) {
    return { status: "error", message: "missing_fields" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "invalid_email" };
  }
  if (message.length < MESSAGE_MIN_LENGTH) {
    return { status: "error", message: "message_too_short" };
  }
  const links = message.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (links > MAX_LINKS) {
    return { status: "error", message: "too_many_links" };
  }

  const name = `${firstName} ${lastName}`;
  const topicName = SUPPORT_TOPIC_NAMES[topic];
  // Extra details go at the top of the stored message, so they show in the
  // admin panel and the notification email without a schema change.
  const details = [
    `Topic: ${topicName}`,
    orderNumber && `Order number: ${orderNumber}`,
    phone && `Phone: ${phone}`,
  ]
    .filter(Boolean)
    .join("\n");
  const fullMessage = `${details}\n\n${message}`;

  const supabase = await createClient();
  const { error } = await supabase.from("support_tickets").insert({
    name,
    email,
    message: fullMessage,
    subject: `${topicName} — ${name}`,
    channel: "web",
    status: "open",
  });

  if (error) {
    return { status: "error", message: "server_error" };
  }

  // Best-effort notifications — never block the ticket from being saved
  // if either email fails to send (see lib/email.ts).
  // Settings page address wins; ADMIN_EMAIL env var is the fallback.
  const settings = await getStoreSettings();
  const adminEmail = settings.notificationEmail || process.env.ADMIN_EMAIL;
  if (adminEmail) {
    const adminNotification = supportTicketAdminNotification({
      name,
      email,
      message: fullMessage,
      topic: topicName,
    });
    await sendEmail({
      to: adminEmail,
      subject: adminNotification.subject,
      html: adminNotification.html,
      replyTo: email,
    });
  } else {
    console.error("ADMIN_EMAIL not set — skipped support ticket notification");
  }

  const customerAck = supportTicketCustomerAck(locale);
  await sendEmail({
    to: email,
    subject: customerAck.subject,
    html: customerAck.html,
  });

  return { status: "success" };
}
