import { getStoreSettings } from "@/lib/settings";
import {
  COMPANY_BLOCK,
  LEGAL_LAST_UPDATED,
  VAT_PRICES,
  getLegalDocument,
  legalLabels,
} from "@/lib/legal-content";

/** Renders the Privacy Policy or Terms, filling in company details. */
export default async function LegalPage({
  locale,
  doc,
}: {
  locale: string;
  doc: "privacy" | "terms";
}) {
  const [settings, document] = [
    await getStoreSettings(),
    getLegalDocument(locale, doc),
  ];
  const l = legalLabels(locale);

  const companyBlock = settings.companyName ? (
    <address className="rounded-md border border-black/10 bg-black/[0.02] p-4 not-italic">
      <strong className="text-black">{settings.companyName}</strong>
      {settings.companyNumber && (
        <>
          <br />
          {l.companyNumber}: {settings.companyNumber}
        </>
      )}
      {settings.companyAddress && (
        <>
          <br />
          {l.address}: {settings.companyAddress}
        </>
      )}
      {settings.vatNumber && (
        <>
          <br />
          {l.vatNumber}: {settings.vatNumber}
        </>
      )}
      <br />
      {l.email}:{" "}
      <a href="mailto:info@wayra.life" className="underline">
        info@wayra.life
      </a>
    </address>
  ) : (
    <p className="rounded-md border border-black/10 bg-black/[0.02] p-4">
      WAYRA.life · {l.email}:{" "}
      <a href="mailto:info@wayra.life" className="underline">
        info@wayra.life
      </a>
      <br />
      <span className="text-black/50">{l.pending}</span>
    </p>
  );

  // VAT sentence only once we know who the seller is.
  const vatSentence = settings.vatNumber
    ? l.vatIncluded
    : settings.companyName
      ? l.vatNotRegistered
      : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold">{document.title}</h1>
      {document.translationNote && (
        <p className="mt-2 text-sm text-black/50">{document.translationNote}</p>
      )}
      <p className="mt-4 text-black/70">{document.intro}</p>

      {document.sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">{section.heading}</h2>
          <div className="flex flex-col gap-3 leading-relaxed text-black/70">
            {section.paragraphs.map((p, i) => {
              if (p === COMPANY_BLOCK) return <div key={i}>{companyBlock}</div>;
              if (p === VAT_PRICES)
                return vatSentence ? <p key={i}>{vatSentence}</p> : null;
              return <p key={i}>{p}</p>;
            })}
          </div>
        </section>
      ))}

      <p className="mt-12 text-sm text-black/50">
        {l.lastUpdated}: {LEGAL_LAST_UPDATED}
      </p>
    </div>
  );
}
