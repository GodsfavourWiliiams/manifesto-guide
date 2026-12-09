"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Experience, Mode } from "@/lib/experience";
import { locales } from "@/lib/locales";
import { Icon, Popover } from "./ui";
import {
  AskPanel,
  LanguageOptions,
  ReadingSettings,
  SharePanel,
  SourcePanel,
} from "./utility-panels";

export function TopicHeader({
  topic,
  mode,
  progress = 0,
}: {
  topic: Experience;
  mode: Mode;
  progress?: number;
}) {
  const router = useRouter();
  return (
    <header
      className={`masthead topic-masthead ${mode === "watch" ? "ink-masthead" : ""}`}
    >
      <div className="page-shell topic-nav">
        <div className="topic-brand">
          <Link className="pill" href={`/?lang=${topic.locale}`}>
            <Icon name="arrow_back" />
            Topics
          </Link>
          <span className="topic-nav-title">{topic.title}</span>
        </div>
        <nav className="mode-switcher" aria-label="Experience mode">
          {(
            [
              ["watch", "Watch", "play_circle"],
              ["listen", "Listen", "headphones"],
              ["read", "Read", "auto_stories"],
            ] as const
          ).map(([value, label, icon]) => (
            <Link
              key={value}
              href={`/topics/${topic.slug}?mode=${value}&lang=${topic.locale}`}
              className={mode === value ? "is-active" : ""}
              aria-current={mode === value ? "page" : undefined}
            >
              <Icon name={icon} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions topic-actions">
          <Popover
            compact
            id="language-popover"
            label={
              locales.find((item) => item.code === topic.locale)?.label ??
              "Language"
            }
            icon="translate"
          >
            <LanguageOptions
              locale={topic.locale}
              onSelect={(code) => {
                document
                  .querySelectorAll<HTMLElement>("[popover]:popover-open")
                  .forEach((element) => element.hidePopover());
                router.push(`/topics/${topic.slug}?mode=${mode}&lang=${code}`, {
                  scroll: false,
                });
              }}
            />
          </Popover>
          <Popover id="source-popover" label="Source" icon="menu_book">
            <SourcePanel />
          </Popover>
          <Popover
            id="settings-popover"
            label="Reading settings"
            icon="tune"
            iconOnly
          >
            <h2 className="panel-title">Reading settings</h2>
            <ReadingSettings />
          </Popover>
          <Popover id="share-popover" label="Share" icon="ios_share">
            <SharePanel
              title={topic.title}
              films={topic.films}
              poster={topic.poster}
            />
          </Popover>
          <Popover id="ask-popover" label="Ask" icon="mic" gold>
            <AskPanel />
          </Popover>
        </div>
      </div>
      {mode === "read" && (
        <div
          className="reading-progress"
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div style={{ transform: `scaleX(${progress})` }} />
        </div>
      )}
    </header>
  );
}
