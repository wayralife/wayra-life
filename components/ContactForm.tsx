"use client";

import { useActionState, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  submitSupportTicket,
  type SupportFormState,
} from "@/app/[locale]/support/actions";
import { SUPPORT_TOPICS, MESSAGE_MIN_LENGTH } from "@/lib/support-topics";

const initialState: SupportFormState = { status: "idle" };

const inputClass =
  "w-full rounded-xl border border-black/15 bg-white px-4 py-3 focus:border-[#6E4C26] focus:outline-none focus:ring-2 focus:ring-[#6E4C26]/20";

function Label({
  htmlFor,
  children,
  required = false,
  optionalText,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
  optionalText?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium">
      {children}{" "}
      {required ? (
        <span className="text-red-600">*</span>
      ) : (
        optionalText && (
          <span className="font-normal text-black/45">({optionalText})</span>
        )
      )}
    </label>
  );
}

export default function ContactForm() {
  const t = useTranslations("support");
  const locale = useLocale();
  const [state, formAction, isPending] = useActionState(
    submitSupportTicket,
    initialState
  );
  // When the form was shown — submissions that come back within a couple of
  // seconds are almost always bots (checked on the server).
  const [renderedAt] = useState(() => Date.now());

  if (state.status === "success") {
    return (
      <p className="rounded-xl border border-green-600/30 bg-green-50 p-6 text-green-800">
        {t("success")}
      </p>
    );
  }

  const errorText =
    state.status === "error"
      ? state.message === "invalid_email"
        ? t("errorInvalidEmail")
        : state.message === "message_too_short"
          ? t("errorMessageShort", { min: MESSAGE_MIN_LENGTH })
          : state.message === "missing_fields"
            ? t("errorMissing")
            : state.message === "too_many_links"
              ? t("errorLinks")
              : t("errorGeneric")
      : null;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="rendered_at" value={renderedAt} />

      {/* Honeypot: hidden from people, bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company_website">Company website</label>
        <input
          id="company_website"
          name="company_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="first_name" required>
            {t("firstNameLabel")}
          </Label>
          <input
            id="first_name"
            name="first_name"
            type="text"
            required
            autoComplete="given-name"
            maxLength={80}
            className={inputClass}
          />
        </div>
        <div>
          <Label htmlFor="last_name" required>
            {t("lastNameLabel")}
          </Label>
          <input
            id="last_name"
            name="last_name"
            type="text"
            required
            autoComplete="family-name"
            maxLength={80}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="email" required>
            {t("emailLabel")}
          </Label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
            placeholder={t("emailPlaceholder")}
            className={inputClass}
          />
        </div>
        <div>
          <Label htmlFor="phone" optionalText={t("optional")}>
            {t("phoneLabel")}
          </Label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="topic" required>
            {t("topicLabel")}
          </Label>
          <div className="relative">
            <select
              id="topic"
              name="topic"
              required
              defaultValue=""
              className={`${inputClass} appearance-none pr-10`}
            >
              <option value="" disabled>
                {t("topicPlaceholder")}
              </option>
              {SUPPORT_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {t(`topics.${topic}`)}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/50"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
        <div>
          <Label htmlFor="order_number" optionalText={t("optional")}>
            {t("orderNumberLabel")}
          </Label>
          <input
            id="order_number"
            name="order_number"
            type="text"
            maxLength={40}
            placeholder={t("orderNumberPlaceholder")}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="message" required>
          {t("messageLabel")}
        </Label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          minLength={MESSAGE_MIN_LENGTH}
          maxLength={5000}
          placeholder={t("messagePlaceholder")}
          className={inputClass}
        />
      </div>

      <label className="flex items-start gap-3 text-sm text-black/70">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#6E4C26]"
        />
        <span>
          {t.rich("consent", {
            privacy: (chunks) => (
              <Link href="/privacy-policy" className="underline">
                {chunks}
              </Link>
            ),
          })}{" "}
          <span className="text-red-600">*</span>
        </span>
      </label>

      {errorText && <p className="text-sm text-red-600">{errorText}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-[#6E4C26] px-8 py-3.5 font-medium text-white transition hover:bg-[#5a3e1f] disabled:cursor-not-allowed disabled:bg-[#6E4C26]/40 sm:w-fit"
      >
        {isPending ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
