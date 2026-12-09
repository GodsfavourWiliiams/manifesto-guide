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
import { AskPanel, LanguageOptions, ReadingSettings } from "./utility-panels";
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
  const router = useRouter();
  const { settings } = usePreferences();
  const filtered = topics.filter((topic) =>
    `${topic.title} ${keywords[topic.order - 1]}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div ref={root}>
      <header className="masthead">
        <div className="page-shell home-nav">
          <div className="brand-group">
            <span className="brand-dot" />
            <Link href="/" className="brand">
              Manifesto Guide
            </Link>
            <span className="edition">Civic Edition</span>
          </div>
          <div className="nav-actions">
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
            <Popover
              id="home-settings"
              label="Reading and data settings"
              icon="tune"
              iconOnly
            >
              <h2 className="panel-title">Reading & data settings</h2>
              <ReadingSettings />
            </Popover>
            <Popover id="home-ask" label="Ask Manifesto" icon="mic" gold>
              <AskPanel key={query} initialQuestion={query} />
            </Popover>
          </div>
        </div>
      </header>
      <main id="main">
        <section className="home-hero">
          <div className="page-shell hero-grid">
            <div className="hero-copy">
              <div className="hero-label">
                <span>Read · Listen · Watch</span>
                <span className="label-dot">•</span>
                <span>No account required</span>
              </div>
              <h1 aria-label="What would you like to explore?">
                {"What would you like to explore?".split(" ").map((word, i) => (
                  <span className="word-mask" aria-hidden="true" key={i}>
                    <span className="hero-word">{word}</span>{" "}
                  </span>
                ))}
              </h1>
              <p>
                Pick any subject below to explore illustrations and discover the
                guide. Reviewed stories, audio and short explainers are being
                prepared.
              </p>
              <form
                className="hero-search"
                onSubmit={(event) => {
                  event.preventDefault();
                  document.getElementById("home-ask")?.showPopover();
                  document.getElementById("policy-question")?.focus();
                }}
              >
                <Icon name="search" />
                <label htmlFor="topic-search" className="sr-only">
                  Search topics or ask a question
                </label>
                <input
                  id="topic-search"
                  placeholder="Ask a question about power, food, jobs…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  maxLength={120}
                />
                <button type="submit" className="pill pill-gold">
                  Ask
                </button>
              </form>
            </div>
            {!settings.lowData && (
              <figure className="hero-art">
                <div className="hero-art-frame">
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
        <div className="page-shell discovery-content">
          {query && (
            <div className="search-status">
              <span role="status">
                {filtered.length} matching{" "}
                {filtered.length === 1 ? "topic" : "topics"}
              </span>
              <button className="text-link" onClick={() => setQuery("")}>
                Show all topics
              </button>
            </div>
          )}
          <section className="topic-grid" aria-label="Manifesto topics">
            {filtered.map((topic) => (
              <a
                key={topic.id}
                href={`/topics/${topic.slug}?lang=${locale}`}
                className={`topic-card topic-card-${topic.order}`}
              >
                <Artwork
                  picture={topic.picture}
                  sizes={
                    topic.order > 7
                      ? "(max-width: 767px) 100vw, 50vw"
                      : "(max-width: 767px) 100vw, 33vw"
                  }
                />
                <div className="card-scrim" />
                <span
                  className={`topic-badge ${topic.order === 1 ? "badge-gold" : ""}`}
                >
                  {badges[topic.order - 1]}
                </span>
                <div className="topic-card-bottom">
                  <h2>{topic.title}</h2>
                  <span className="topic-arrow">
                    <Icon name="arrow_forward" />
                  </span>
                </div>
              </a>
            ))}
          </section>
          {filtered.length === 0 && (
            <p className="empty-search">
              No matching topic. Try “power”, “food” or “jobs”.
            </p>
          )}
          <footer className="home-footer">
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
    </div>
  );
}
