"use client";

import { Link } from "@/i18n/navigation";

/**
 * "Email us" link that opens the visitor's email app — without the address
 * ever appearing in the page's HTML, so spam bots that scrape sites for
 * addresses (and mailto: links) find nothing. The address is assembled only
 * when a person clicks. Without JavaScript it falls back to the contact form.
 */
const USER = "info";
const DOMAIN = "wayra.life";

export default function EmailUsLink({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href="/support#contact-form"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        window.location.href = `mailto:${USER}@${DOMAIN}`;
      }}
    >
      {children}
    </Link>
  );
}
