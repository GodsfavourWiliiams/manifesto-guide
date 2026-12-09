"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Experience, Mode } from "@/lib/experience";
import { topicHref, type ScenePosition } from "@/lib/scene-navigation";
import { locales } from "@/lib/locales";
import { Icon, Popover } from "./ui";
import {
  AskPanel,
  LanguageOptions,
  SourcePanel,
} from "./utility-panels";

export function TopicHeader({
  topic,
  mode,
  progress = 0,
  position,
}: {
  topic: Experience;
  mode: Mode;
  progress?: number;
  position: ScenePosition;
}) {
  const router = useRouter();
  return (
    <header
      className={`masthead sticky top-0 z-[40] text-white bg-deep-forest [border-bottom:1px_solid_#b9d9ae33] topic-masthead ${mode === "watch" ? "ink-masthead [&.ink-masthead]:bg-deep-ink [&.ink-masthead_.pill]:bg-deep-forest [&.ink-masthead_.mode-switcher]:bg-deep-forest [&.ink-masthead_.pill-gold]:bg-warm-gold" : ""}`}
    >
      <div className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-6 topic-nav [&.topic-nav]:flex [&.topic-nav]:items-center [&.topic-nav]:justify-between [&.topic-nav]:gap-3 [&.topic-nav]:py-2 [&.topic-nav]:min-h-13.5 max-lg:[&.topic-nav]:flex-wrap max-lg:[&.topic-nav_.mode-switcher]:ml-auto max-md:[&.topic-nav]:[gap:10px_8px] max-md:[&.topic-nav]:grid max-md:[&.topic-nav]:[grid-template-columns:auto_1fr] max-md:[&.topic-nav]:px-4 max-md:[&.topic-nav_.mode-switcher]:[grid-row:2] max-md:[&.topic-nav_.mode-switcher]:[grid-column:1_/_-1] max-md:[&.topic-nav_.mode-switcher]:w-full max-md:[&.topic-nav_.mode-switcher]:m-0 max-md:[&.topic-nav_.mode-switcher_a]:flex-1 max-md:[&.topic-nav_.mode-switcher_a]:justify-center max-md:[&.topic-nav_.mode-switcher_a]:min-h-9">
        <div className="topic-brand flex items-center gap-2 min-w-0 max-md:[&_.pill]:px-3 max-md:[grid-column:1] max-md:[grid-row:1]">
          <Link className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white" href={`/?lang=${topic.locale}`}>
            <Icon name="arrow_back" />
            Topics
          </Link>
          <span className="topic-nav-title font-display font-semibold text-[20px] leading-[28px] whitespace-nowrap max-[1200px]:hidden">{topic.title}</span>
        </div>
        <nav className="mode-switcher inline-flex items-center gap-1 bg-deep-ink p-1 border border-soft-sage/25 rounded-full shrink-0 [&_a]:[padding:4px_12px] [&_a]:rounded-full [&_a]:inline-flex [&_a]:gap-1 [&_a]:items-center [&_a]:text-soft-sage [&_a]:font-body [&_a]:font-medium [&_a]:text-[12px] [&_a]:leading-[18px] [&_a.is-active]:bg-warm-gold [&_a.is-active]:text-deep-ink max-md:[&_a]:px-2.5" aria-label="Experience mode">
          {(
            [
              ["watch", "Watch", "play_circle"],
              ["listen", "Listen", "headphones"],
              ["read", "Read", "auto_stories"],
            ] as const
          ).map(([value, label, icon]) => (
            <Link
              key={value}
              href={topicHref(topic.slug, value, topic.locale, position)}
              onClick={() => document.querySelectorAll<HTMLMediaElement>("audio,video").forEach((media) => media.pause())}
              className={mode === value ? "is-active" : ""}
              aria-current={mode === value ? "page" : undefined}
            >
              <Icon name={icon} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions flex items-center gap-1 max-md:ml-auto topic-actions [&_.pill]:px-2.5 max-[1200px]:[&_.pill]:px-[9px] max-lg:ml-auto max-md:w-auto max-md:justify-end max-md:ml-0 max-md:[grid-column:2] max-md:[grid-row:1] max-md:gap-0.5 max-md:[&_.pill]:text-[11px] max-md:[&_.pill]:h-11 max-md:[&_.pill]:min-w-10 max-md:[&_.pill]:w-10 max-md:[&_.pill]:p-0 max-md:[&_.pill]:justify-center max-md:[&_.pill_.icon]:text-[16px] max-md:[&_.icon-button]:w-8 max-md:[&_.pill_>_span:not(.icon)]:hidden">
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
                document.querySelectorAll<HTMLMediaElement>("audio,video").forEach((media) => media.pause());
                router.push(topicHref(topic.slug, mode, code, { ...position, offset: 0 }), {
                  scroll: false,
                });
              }}
            />
          </Popover>
          <Popover id="source-popover" label="Source" icon="menu_book">
            <SourcePanel />
          </Popover>
          <Popover id="ask-popover" label="Ask" icon="mic" gold>
            <AskPanel />
          </Popover>
        </div>
      </div>
      {mode === "read" && (
        <div
          className="reading-progress h-0.5 bg-deep-ink [&_>_div]:h-full [&_>_div]:w-full [&_>_div]:bg-warm-gold [&_>_div]:[transform-origin:left]"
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
