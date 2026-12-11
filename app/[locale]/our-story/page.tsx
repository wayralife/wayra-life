import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { pageMetadata, toDescription } from "@/lib/site";
import { getContentBlock } from "@/lib/content";
import { Link } from "@/i18n/navigation";

interface OurStoryContent {
  title?: string;
  body?: string;
  imageUrl?: string;
}

interface StoryChapter {
  heading?: string;
  paragraphs: string[];
}

/**
 * Splits the admin-edited body into chapters: every "## " line starts a new
 * chapter, every other line is a paragraph of the current chapter. The text
 * stays fully editable in the CMS; only the layout is fixed here.
 */
function splitChapters(body: string): StoryChapter[] {
  const chapters: StoryChapter[] = [];
  for (const raw of body.split(/\r?\n+/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) {
      chapters.push({ heading: line.slice(3).trim(), paragraphs: [] });
    } else {
      if (chapters.length === 0) chapters.push({ paragraphs: [] });
      chapters[chapters.length - 1].paragraphs.push(line);
    }
  }
  return chapters;
}

/** Grzegorz's own photos, one per chapter (in order). */
const CHAPTER_IMAGES = [
  { src: "/images/our-story/atacama-together.jpg", altKey: "alt1", position: "50% 60%" },
  { src: "/images/our-story/valparaiso-street.jpg", altKey: "alt2", position: "50% 55%" },
  { src: "/images/our-story/chile-volcano-town.jpg", altKey: "alt3", position: "50% 45%" },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  const content = await getContentBlock<OurStoryContent>("our_story", locale);
  return pageMetadata({
    locale,
    path: "/our-story",
    title: content?.title || "Our Story",
    description: tMeta("ourStoryDescription") || toDescription(content?.body),
    images: [{ url: "/images/our-story/putney-bridge-night.jpg" }],
    type: "article",
  });
}

export default async function OurStoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("ourStory");
  const content = await getContentBlock<OurStoryContent>("our_story", locale);

  const title = content?.title || "Our Story";
  const chapters = splitChapters(content?.body || "");

  // A short last line ("Welcome to our story. Welcome to WAYRA.") becomes
  // the closing quote instead of an ordinary paragraph.
  let closing: string | undefined;
  const last = chapters[chapters.length - 1];
  if (last && last.paragraphs.length > 1) {
    const candidate = last.paragraphs[last.paragraphs.length - 1];
    if (candidate.length <= 90) {
      closing = candidate;
      last.paragraphs = last.paragraphs.slice(0, -1);
    }
  }

  const steps = [
    { n: "01", title: t("step1Title"), text: t("step1Text") },
    { n: "02", title: t("step2Title"), text: t("step2Text") },
    { n: "03", title: t("step3Title"), text: t("step3Text") },
  ];

  return (
    <div>
      {/* Hero: Putney Bridge at night — where the story began */}
      <section className="relative h-[60vh] min-h-[320px] w-full overflow-hidden sm:h-[70vh]">
        <Image
          src="/images/our-story/putney-bridge-night.jpg"
          alt={t("heroAlt")}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_55%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/40" />
        <div className="absolute inset-0 flex flex-col items-center justify-start px-4 pt-[14vh] text-center text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/80">
            {t("heroEyebrow")}
          </p>
          <h1 className="mt-3 text-4xl font-semibold uppercase tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] sm:text-6xl">
            {title}
          </h1>
        </div>
      </section>

      {/* Journey: London → Chile → WAYRA */}
      <section className="bg-[#6E4C26] text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-white/70">
            {t("journeyTitle")}
          </p>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {steps.map((step, i) => (
              <li key={step.n} className="relative text-center">
                <span className="text-sm font-semibold text-[#E6C88F]">{step.n}</span>
                <h2 className="mt-1 text-2xl font-semibold">{step.title}</h2>
                <p className="mx-auto mt-2 max-w-xs text-white/80">{step.text}</p>
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-[-0.9rem] top-6 hidden text-2xl text-[#E6C88F] sm:block"
                  >
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Chapters: text and photo, alternating sides */}
      {chapters.map((chapter, i) => {
        const image = CHAPTER_IMAGES[i];
        const imageRight = i % 2 === 1;
        return (
          <section
            key={i}
            className={imageRight ? "bg-white" : "bg-[#F6F1E7]"}
          >
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-14 lg:py-20">
              {image && (
                <div
                  className={`relative aspect-[4/5] w-full overflow-hidden rounded-3xl shadow-sm sm:aspect-[4/3] md:aspect-[4/5] ${
                    imageRight ? "md:order-2" : ""
                  }`}
                >
                  <Image
                    src={image.src}
                    alt={t(image.altKey)}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: image.position }}
                  />
                </div>
              )}
              <div className={image ? undefined : "md:col-span-2 md:mx-auto md:max-w-3xl"}>
                {chapter.heading && (
                  <h2 className="text-3xl font-semibold tracking-tight text-[#3B2A17] sm:text-4xl">
                    {chapter.heading}
                  </h2>
                )}
                <div className="mt-2 h-1 w-14 rounded-full bg-[#6E4C26]/60" />
                {chapter.paragraphs.map((p, j) => (
                  <p key={j} className="mt-5 text-lg leading-relaxed text-black/70">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Closing quote + call to action */}
      <section className="bg-[#F3EBDD]">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:py-20">
          {closing && (
            <p className="font-display text-3xl font-semibold italic leading-snug text-[#3B2A17] sm:text-4xl">
              “{closing}”
            </p>
          )}
          <p className="mt-6 text-black/60">{t("ctaText")}</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#6E4C26] px-8 py-3.5 font-medium text-white transition hover:bg-[#5a3e1f]"
          >
            {t("ctaButton")} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
