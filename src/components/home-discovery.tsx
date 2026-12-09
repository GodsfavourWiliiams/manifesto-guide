"use client";
import Link from "next/link";
import { site } from "@/lib/site";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useEntrance } from "./use-entrance";
import type { Locale } from "@/lib/content/schema";
import type { DiscoveryTopic, Picture } from "@/lib/experience";
import { locales } from "@/lib/locales";
import { Artwork, Icon, Popover } from "./ui";
import { LanguageOptions } from "./utility-panels";
import { FloatingShare } from "./floating-share";
import { usePreferences } from "./animation-provider";

const badges = [
  "01 · Power",
  "02 · Markets",
  "03 · Safety",
  "04",
  "05",
  "06",
  "07",
  "08 · Transport",
  "09 · Institutions",
];
const keywords = [
  "power light fuel",
  "markets prices food",
  "police protection crime",
  "employment work enterprise",
  "school learning",
  "hospital health clinic",
  "farming crops",
  "transport roads",
  "government digital accountability",
];
export function HomeDiscovery({
  topics,
  hero,
  locale,
}: {
  topics: DiscoveryTopic[];
  hero: Picture | null;
  locale: Locale;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, "home");
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState(false);
  const questionInput = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { settings, reducedMotion } = usePreferences();
  function focusQuestion() {
    questionInput.current?.focus({ preventScroll: true });
    questionInput.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "center" });
  }
  const filtered = topics.filter((topic) =>
    `${topic.title} ${keywords[topic.order - 1]}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div ref={root}>
      <header className="masthead sticky top-0 z-[40] text-white bg-deep-forest [border-bottom:1px_solid_#b9d9ae33]">
        <div className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-4 home-nav [&.home-nav]:flex [&.home-nav]:items-center [&.home-nav]:justify-between [&.home-nav]:gap-4 [&.home-nav]:py-2 [&.home-nav]:min-h-13.5 max-md:[&.home-nav]:flex-nowrap max-md:[&.home-nav]:gap-2 max-md:[&.home-nav]:py-3 max-md:[&.home-nav]:px-4.5 max-md:[&.home-nav_.nav-actions]:w-auto max-md:[&.home-nav_.nav-actions]:justify-between max-md:[&.home-nav_.nav-actions]:gap-1 max-md:[&.home-nav_.brand]:text-[22px] max-md:[&.home-nav_.brand]:whitespace-nowrap max-md:[&.home-nav_.brand-group]:gap-1.5 max-md:[&.home-nav_.nav-actions_.pill]:w-10 max-md:[&.home-nav_.nav-actions_.pill]:h-11 max-md:[&.home-nav_.nav-actions_.pill]:p-0 max-md:[&.home-nav_.nav-actions_.pill]:justify-center max-md:[&.home-nav_.nav-actions_.pill_>_span:not(.icon)]:hidden">
          <div className="brand-group flex items-center gap-2">
            <span className="brand-dot w-2.5 h-2.5 bg-warm-gold rounded-full shrink-0" />
            <Link href="/" className="brand font-display font-medium text-[28px] leading-[34px] tracking-[-0.2px] whitespace-nowrap max-md:text-[26px]">
              Manifesto Guide
            </Link>
            <span className="edition px-2 py-1 rounded-full text-soft-sage bg-deep-ink text-[12px] leading-[16px] max-md:hidden">Civic Edition</span>
          </div>
          <div className="nav-actions flex items-center gap-1 max-md:ml-auto">
            <Popover
              compact
              id="home-language"
              label={
                locales.find((item) => item.code === locale)?.label ??
                "Language"
              }
              icon="translate"
            >
              <LanguageOptions
                locale={locale}
                onSelect={(code) => {
                  document.getElementById("home-language")?.hidePopover();
                  router.push(`/?lang=${code}`, { scroll: false });
                }}
              />
            </Popover>
            <button type="button" onClick={focusQuestion} aria-label="Ask Manifesto" className="pill inline-flex min-h-9 items-center justify-center gap-1 rounded-full bg-warm-gold px-4 text-xs font-medium text-deep-ink transition-colors hover:bg-soft-sage">
              <Icon name="mic" /><span>Ask Manifesto</span>
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <section className="home-hero text-white bg-deep-forest [border-bottom:1px_solid_#b9d9ae33]">
          <div className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-4 hero-grid grid [grid-template-columns:7fr_5fr] gap-8 py-8 items-center max-lg:grid-cols-1 max-md:py-5 max-md:gap-4">
            <div className="hero-copy flex flex-col items-start gap-4 [&_h1]:max-w-170 [&_h1]:text-[64px] [&_h1]:leading-[68px] [&_h1]:tracking-[-1.2px] [&_h1]:font-semibold [&_h1]:text-balance [&_>_p]:max-w-144 [&_>_p]:text-soft-sage [&_>_p]:text-[18px] [&_>_p]:leading-[28px] [&_>_p]:text-pretty max-lg:[&_h1]:text-[32px] max-lg:[&_h1]:leading-[36px] max-lg:[&_h1]:tracking-[-0.5px] max-lg:[&_h1]:max-w-120 max-md:gap-3 max-md:[&_>_p]:text-[14px] max-md:[&_>_p]:leading-[22px] max-md:[&_h1]:text-[30px] max-md:[&_h1]:leading-[34px] max-md:[&_h1]:max-w-85">
              <div className="hero-label inline-flex items-center gap-1 [padding:4px_16px] rounded-full border border-soft-sage/25 bg-deep-ink text-soft-sage text-[12px] leading-[16px] [&_>_span:first-child]:text-warm-gold max-md:px-3 max-md:text-[11px]">
                <span>Read · Listen · Watch</span>
                <span className="label-dot opacity-40">•</span>
                <span>No account required</span>
              </div>
              <h1 aria-label="What would you like to explore?">
                {"What would you like to explore?".split(" ").map((word, i) => (
                  <span className="word-mask [margin-inline-end:0.18em] inline-block overflow-hidden [vertical-align:bottom] [padding:0_0.025em_0.12em] mb-[-0.12em]" aria-hidden="true" key={i}>
                    <span className="hero-word inline-block [transform-origin:left_bottom]">{word}</span>{" "}
                  </span>
                ))}
              </h1>
              <p>
                Pick any subject below to explore illustrations and discover the
                guide. Reviewed stories, audio and short explainers are being
                prepared.
              </p>
              <form
                className="hero-search flex items-center gap-1 w-full max-w-128 border border-soft-sage/30 rounded-full [padding:4px_4px_4px_24px] bg-deep-ink text-warm-gold [&:focus-within]:border-warm-gold [&_input]:w-full [&_input]:min-w-0 [&_input]:flex-1 [&_input]:bg-transparent [&_input]:text-white [&_input]:[border:0] [&_input]:[outline:0] [&_input]:[padding:6px_8px] [&_input]:text-[15px] [&_input::placeholder]:text-[#b9d9aeb3] [&_.pill]:min-h-7 [&_.pill]:py-1 max-md:pl-3 max-md:[&_input]:text-[12px]"
                onSubmit={(event) => {
                  event.preventDefault();
                  setAsked(true);
                  focusQuestion();
                }}
              >
                <Icon name="search" />
                <label htmlFor="topic-search" className="sr-only">
                  Search topics or ask a question
                </label>
                <input
                  id="topic-search"
                  ref={questionInput}
                  aria-describedby={asked ? "ask-preview-note" : undefined}
                  placeholder="Ask a question about power, food, jobs…"
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setAsked(false); }}
                  maxLength={120}
                />
                <button type="submit" className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white pill-gold [&.pill-gold]:text-deep-ink [&.pill-gold]:bg-warm-gold [&.pill-gold]:border-transparent [&.pill-gold:hover:not(:disabled)]:text-deep-ink [&.pill-gold:hover:not(:disabled)]:bg-soft-sage">
                  Ask
                </button>
              </form>
              {asked && <div id="ask-preview-note" role="status" className="max-w-lg text-sm leading-6 text-soft-sage">AI answers are coming soon. <a href={site.manifestoUrl} target="_blank" rel="noopener noreferrer" className="text-warm-gold underline underline-offset-4">Read the original manifesto</a>.</div>}
            </div>
            {!settings.lowData && (
              <figure className="hero-art rounded-[28px] overflow-hidden border border-soft-sage/25 [box-shadow:0_25px_50px_-12px_#0004] bg-deep-ink [&_figcaption]:[padding:16px_24px] [&_figcaption]:[border-top:1px_solid_#b9d9ae33] [&_figcaption]:flex [&_figcaption]:justify-between [&_figcaption]:gap-2 [&_figcaption]:items-center [&_figcaption_em]:text-warm-gold [&_figcaption_em]:italic [&_figcaption_em]:font-display [&_figcaption_em]:font-semibold [&_figcaption_em]:text-[16px] [&_figcaption_em]:leading-[24px] [&_figcaption_>_span]:text-[12px] [&_figcaption_>_span]:text-soft-sage max-lg:max-w-full max-md:hidden">
                <div className="hero-art-frame relative h-72">
                  <Artwork
                    picture={hero}
                    priority
                    sizes="(max-width: 1023px) 100vw, 480px"
                  />
                </div>
                <figcaption>
                  <em>Interactive Civic Guide</em>
                  <span>Illustration preview</span>
                </figcaption>
              </figure>
            )}
          </div>
        </section>
        <div className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-4 discovery-content py-8 max-md:py-4">
          {query && (
            <div className="search-status flex justify-between pb-4">
              <span role="status">
                {filtered.length} matching{" "}
                {filtered.length === 1 ? "topic" : "topics"}
              </span>
              <button className="text-link [&:hover]:underline [&:hover]:[text-underline-offset:3px] [color:inherit] text-[12px] font-medium inline-flex items-center gap-1" onClick={() => setQuery("")}>
                Show all topics
              </button>
            </div>
          )}
          <section className="topic-grid grid grid-cols-12 gap-4 max-md:grid-cols-2 max-md:gap-3" aria-label="Manifesto topics">
            {filtered.map((topic) => (
              <a
                key={topic.id}
                href={`/topics/${topic.slug}?lang=${locale}`}
                className={`topic-card group relative isolate overflow-hidden rounded-[22px] bg-deep-ink text-white shadow-md transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none md:rounded-[28px] [&_img]:transition-transform [&_img]:duration-500 hover:[&_img]:scale-105 motion-reduce:[&_img]:transform-none ${
                  topic.order === 1 ? "col-span-2 h-[248px] md:col-span-5 md:h-72" :
                  topic.order === 2 ? "h-50 md:col-span-4 md:h-72" :
                  topic.order === 3 ? "h-50 md:col-span-3 md:h-72" :
                  topic.order > 7 ? "col-span-2 h-[clamp(248px,65vw,340px)] md:col-span-6 md:h-[clamp(280px,28vw,360px)]" :
                  "h-50 md:col-span-3 md:h-64"
                }`}
              >
                <Artwork
                  picture={topic.picture}
                  sizes={
                    topic.order > 7
                      ? "(max-width: 767px) 100vw, 50vw"
                      : "(max-width: 767px) 100vw, 33vw"
                  }
                />
                <div className="card-scrim absolute inset-0 [background:linear-gradient(to_top,_var(--ink),_#19221e59_50%,_transparent)] pointer-events-none" />
                <span
                  className={`topic-badge absolute top-4 left-4 border border-soft-sage/30 text-soft-sage bg-[#19221ee6] rounded-full px-2 py-1 font-body font-medium text-[12px] leading-[16px] tracking-[0.3px] max-md:left-3 max-md:top-3 max-md:text-[10px] ${topic.order === 1 ? "badge-gold [&.badge-gold]:border-[#d4a85366] [&.badge-gold]:text-warm-gold" : ""}`}
                >
                  {badges[topic.order - 1]}
                </span>
                <div className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 ${topic.order < 4 || topic.order > 7 ? "md:p-6" : "md:p-4"}`}>
                  <h2 className={`font-display font-semibold ${topic.order === 1 ? "text-[28px] leading-8" : "text-[21px] leading-[25px]"} ${topic.order < 3 || topic.order > 7 ? "md:text-[28px] md:leading-[34px] md:font-medium" : "md:text-xl md:leading-7"}`}>{topic.title}</h2>
                  <span className={`flex size-[26px] shrink-0 items-center justify-center rounded-full text-deep-ink transition-colors group-hover:bg-warm-gold ${topic.order === 1 ? "bg-warm-gold" : "bg-white"} ${topic.order < 3 || topic.order > 7 ? "md:size-10" : "md:size-9"}`}>
                    <Icon name="arrow_forward" />
                  </span>
                </div>
              </a>
            ))}
          </section>
          {filtered.length === 0 && (
            <p className="empty-search [padding:48px_0]">
              No matching topic. Try “power”, “food” or “jobs”.
            </p>
          )}
          <footer className="home-footer mt-6 pt-4 [border-top:1px_solid_var(--line)] flex flex-wrap justify-between gap-2 text-[var(--muted)] text-[12px] leading-[16px] pb-19 [&_a:hover]:underline [&_a:hover]:[text-underline-offset:3px] max-md:gap-3">
            <span>
              Independent civic information experience · Not an official
              campaign website
            </span>
            <a
              href={site.manifestoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Original manifesto · Google Drive ↗
            </a>
          </footer>
        </div>
      </main>
      <FloatingShare title="Manifesto Guide" />
    </div>
  );
}
