"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ScenePosition } from "@/lib/scene-navigation";
import type { Experience, Mode } from "@/lib/experience";
import { usePreferences } from "./animation-provider";
import { Artwork, Icon, Modal } from "./ui";

export function ReadExperience({
  topic,
  onProgress,
  initialScene,
  onPosition,
  modeHref,
}: {
  topic: Experience;
  onProgress: (progress: number) => void;
  initialScene: string;
  onPosition: (position: ScenePosition) => void;
  modeHref: (mode: Mode) => string;
}) {
  const [active, setActive] = useState(Math.max(0, topic.scenes.findIndex((scene) => scene.id === initialScene)));
  const [hotspot, setHotspot] = useState<string | null>(null);
  const [altOpen, setAltOpen] = useState(false);
  const story = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePreferences();
  const scene = topic.scenes[active];
  useEffect(() => {
    if (initialScene) document.getElementById(initialScene)?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [initialScene]);
  useEffect(() => {
    const sections = Array.from(
      story.current?.querySelectorAll<HTMLElement>("[data-scene]") ?? [],
    );
    let frame = 0;
    function update() {
      const target = window.innerHeight * 0.38;
      const index = sections.reduce(
        (best, section, index) =>
          Math.abs(section.getBoundingClientRect().top - target) <
          Math.abs(sections[best].getBoundingClientRect().top - target)
            ? index
            : best,
        0,
      );
      setActive(index);
      onPosition({ sceneId: topic.scenes[index].id, offset: 0 });
      const root = document.documentElement;
      onProgress(
        Math.max(
          0,
          Math.min(
            1,
            window.scrollY /
              Math.max(1, root.scrollHeight - window.innerHeight),
          ),
        ),
      );
      frame = 0;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [topic.scenes, onProgress, onPosition]);
  const selectedHotspot = scene.hotspots.find((item) => item.id === hotspot);
  function jump(index: number) {
    setActive(index);
    onPosition({ sceneId: topic.scenes[index].id, offset: 0 });
    setHotspot(null);
    document.getElementById(topic.scenes[index].id)?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }
  return (
    <>
      <section className="read-opener bg-deep-forest text-white [border-bottom:1px_solid_#b9d9ae26] [&_h1]:font-display [&_h1]:font-semibold [&_h1]:text-[48px] [&_h1]:leading-[54px] [&_h1]:tracking-[-0.8px] [&_h1]:text-balance [&_h1]:my-3 [&_p]:text-soft-sage [&_p]:text-[18px] [&_p]:leading-[28px] max-md:[&_h1]:text-[30px] max-md:[&_h1]:leading-[34px] max-md:[&_h1]:tracking-[-0.4px] max-md:[&_p]:text-[16px] max-md:[&_p]:leading-[26px]">
        <div className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-6 read-opener-grid grid [grid-template-columns:7fr_5fr] gap-10 [align-items:end] py-12 max-lg:grid-cols-1 max-md:py-8 max-md:gap-6">
          <div>
            <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
              Topic {String(topic.order).padStart(2, "0")} · Illustrated visual
              story
            </span>
            <h1>{topic.headline}</h1>
            <p>{topic.description}</p>
          </div>
          <div className="story-facts grid grid-cols-3 [border-block:1px_solid_#b9d9ae33] py-4 [&_>_div]:px-4 [&_>_div]:[border-left:1px_solid_#b9d9ae33] [&_>_div:first-child]:pl-0 [&_>_div:first-child]:[border:0] [&_>_div:last-child]:pr-0 [&_strong]:block [&_strong]:text-warm-gold [&_strong]:font-display [&_strong]:font-semibold [&_strong]:text-[36px] [&_strong]:leading-[42px] [&_strong]:tracking-[-0.4px] [&_span]:text-soft-sage [&_span]:text-[12px] max-md:[&_strong]:text-[28px] max-md:[&_strong]:leading-[34px] max-md:[&_>_div]:px-3 max-md:[&_span]:text-[11px]">
            <div>
              <strong>{String(topic.scenes.length).padStart(2, "0")}</strong>
              <span>
                {topic.status === "available"
                  ? "Story scenes"
                  : "Visual previews"}
              </span>
            </div>
            <div>
              <strong>Read</strong>
              <span>At your pace</span>
            </div>
            <div>
              <strong>
                {topic.status === "available" ? "Ready" : "Pending"}
              </strong>
              <span>Source review</span>
            </div>
          </div>
        </div>
      </section>
      <main id="main" className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-6 reading-layout grid [grid-template-columns:7fr_5fr] gap-12 [align-items:start] py-12 max-lg:grid-cols-1 max-lg:gap-8 max-md:py-8">
        <div className="sticky-stage sticky top-24 flex flex-col gap-4 max-lg:relative max-lg:top-auto">
          <div className="scene-stage relative h-125 overflow-hidden rounded-[28px] bg-deep-ink [box-shadow:0_25px_50px_-12px_#0004] max-md:h-90">
            <AnimatePresence initial={false} mode="sync">
              <motion.div
                key={scene.id}
                className="scene-picture absolute inset-0"
                initial={{ opacity: reducedMotion ? 1 : 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: reducedMotion ? 1 : 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.38 }}
              >
                <Artwork picture={scene.picture} priority />
              </motion.div>
            </AnimatePresence>
            <div className="stage-scrim absolute inset-x-0 bottom-0 h-44 [background:linear-gradient(transparent,_#19221ecc,_var(--ink))] pointer-events-none" />
            {scene.picture &&
              scene.hotspots.map((pin) => (
                <button
                  key={pin.id}
                  className={`hotspot absolute [padding:6px_12px] bg-white text-deep-ink rounded-full font-body font-semibold text-[12px] leading-[16px] [box-shadow:0_10px_20px_#0003] max-w-[28%] [&.is-active]:bg-warm-gold [&.is-active]:[outline:4px_solid_#d4a85359] max-md:px-2 py-1 max-md:text-[10px] max-md:max-w-[30%] ${hotspot === pin.id ? "is-active" : ""}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  aria-pressed={hotspot === pin.id}
                  aria-controls="stage-caption"
                  onClick={() => setHotspot(hotspot === pin.id ? null : pin.id)}
                >
                  {pin.label}
                </button>
              ))}
            <div className="stage-caption absolute inset-x-0 bottom-0 flex items-end gap-4 justify-between p-6 text-white [&_p]:mt-1 [&_p]:text-[15px] [&_p]:leading-[24px] [&_.pill]:bg-[#143d30e6] [&_.pill]:shrink-0 [&_.pill]:[padding:4px_12px] [&_.pill]:min-h-7 max-md:p-4 max-md:gap-2 max-md:[&_p]:text-[13px] max-md:[&_p]:leading-[20px] max-md:[&_.eyebrow]:text-[9px]">
              <div>
                <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
                  Scene {String(active + 1).padStart(2, "0")} of{" "}
                  {String(topic.scenes.length).padStart(2, "0")} ·{" "}
                  {topic.status === "available" ? "Illustrated" : "Preview"}
                </span>
                <p id="stage-caption" aria-live="polite">
                  {selectedHotspot?.explanation ?? scene.description}
                </p>
              </div>
              <button className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white" onClick={() => setAltOpen(true)}>
                Text alt
              </button>
            </div>
          </div>
          <div className="scene-navigation flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[16px] text-[var(--muted)] [&_nav]:flex [&_nav]:gap-1.5 [&_nav]:max-w-full [&_nav]:flex-wrap [&_nav]:p-1 [&_button]:[padding:4px_10px] [&_button]:rounded-full [&_button]:bg-[var(--surface)] [&_button]:whitespace-nowrap [&_button]:font-mono [&_button]:font-medium [&_button]:text-[11px] [&_button]:leading-[16px] [&_button[aria-current]]:bg-deep-forest [&_button[aria-current]]:text-white max-[1200px]:flex-wrap max-md:[&_>_span]:w-full">
            <span>Scroll the story or inspect a scene</span>
            <nav aria-label="Story scenes">
              {topic.scenes.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => jump(index)}
                  aria-current={index === active ? "step" : undefined}
                >
                  {String(index + 1).padStart(2, "0")}{" "}
                  <span>· {item.title.split(" ")[0]}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
        <div className="narrative flex flex-col gap-20 min-w-0 max-md:gap-12" ref={story}>
          {topic.scenes.map((item, index) => (
            <section
              key={item.id}
              id={item.id}
              data-scene={index}
              className="story-section flex flex-col gap-5 [scroll-margin-top:110px] pt-2 [&_+_.story-section]:[border-top:1px_solid_var(--line)] [&_+_.story-section]:pt-10 [&_.eyebrow]:text-deep-forest [&_h2]:font-display [&_h2]:font-medium [&_h2]:text-[28px] [&_h2]:leading-[34px] [&_h2]:tracking-[-0.2px] max-md:[scroll-margin-top:130px] max-md:[&_h2]:text-[26px] max-md:[&_h2]:leading-[32px]"
            >
              <div className="story-section-heading flex justify-between items-center gap-2 [border-bottom:1px_solid_var(--line)] pb-3 max-md:[&_.eyebrow]:text-[10px]">
                <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
                  {String(index + 1).padStart(2, "0")} ·{" "}
                  {topic.status === "available"
                    ? "The proposal"
                    : "Illustration preview"}
                </span>
                <button
                  onClick={() => {
                    setActive(index);
                    onPosition({ sceneId: item.id, offset: 0 });
                    setHotspot(null);
                  }}
                  className="text-link [&:hover]:underline [&:hover]:[text-underline-offset:3px] [color:inherit] text-[12px] font-medium inline-flex items-center gap-1"
                >
                  Focus scene
                </button>
              </div>
              <h2>{item.title}</h2>
              <p className="reading-text text-[18px] leading-[29.25px] text-[var(--muted)] max-md:text-[17px] max-md:leading-[28px]">{item.text}</p>
              <div className="source-divider flex flex-col gap-3 [border-block:1px_solid_var(--line)] py-4 [&_p]:text-[var(--muted)] [&_p]:text-[13px]">
                <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
                  {topic.status === "available"
                    ? "Original manifesto"
                    : "Source status"}
                </span>
                {item.references.length ? (
                  item.references.map((reference, index) =>
                    reference.href ? (
                      <a
                        key={index}
                        className="source-pill inline-flex items-center gap-1.5 text-deep-forest font-mono font-medium text-[11px] leading-[16px]"
                        href={reference.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Icon name="menu_book" />
                        {reference.label}
                      </a>
                    ) : (
                      <span key={index}>{reference.label}</span>
                    ),
                  )
                ) : (
                  <p>
                    No verified figures or page references are published yet.
                  </p>
                )}
              </div>
              <details className="editorial-disclosure [&_summary]:flex [&_summary]:justify-between [&_summary]:items-center [&_summary]:gap-2 [&_summary]:font-semibold [&_summary]:text-[14px] [&_summary]:text-deep-forest [&_summary]:py-2 [&_summary_.icon]:[transition:transform_280ms] [&[open]_summary_.icon]:[transform:rotate(180deg)] [&_p]:my-2 [&_p]:text-[var(--muted)]">
                <summary>
                  Read source and illustration notes <Icon name="expand_more" />
                </summary>
                <p>{item.description}</p>
                <Link href="/sources" className="text-link [&:hover]:underline [&:hover]:[text-underline-offset:3px] [color:inherit] text-[12px] font-medium inline-flex items-center gap-1">
                  Open source document status
                </Link>
              </details>
              {index === topic.scenes.length - 1 && (
                <div className="continue-story flex flex-wrap justify-between items-center gap-4 p-6 rounded-[28px] text-white bg-deep-forest [&_.eyebrow]:text-warm-gold [&_h3]:text-[20px] [&_h3]:leading-[28px] [&_>_div:last-child]:flex [&_>_div:last-child]:gap-2">
                  <div>
                    <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">Continue the story</span>
                    <h3>Watch or listen to this topic</h3>
                  </div>
                  <div>
                    <Link
                      className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white pill-gold [&.pill-gold]:text-deep-ink [&.pill-gold]:bg-warm-gold [&.pill-gold]:border-transparent [&.pill-gold:hover:not(:disabled)]:text-deep-ink [&.pill-gold:hover:not(:disabled)]:bg-soft-sage"
                      href={modeHref("watch")}
                    >
                      Watch
                    </Link>
                    <Link
                      className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white"
                      href={modeHref("listen")}
                    >
                      Listen
                    </Link>
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      </main>
      <Modal
        title="Accessible text alternative"
        open={altOpen}
        onClose={() => setAltOpen(false)}
      >
        <p>{scene.picture?.alt ?? scene.description}</p>
        {!scene.picture && (
          <p className="panel-note text-[13px] leading-[21px] text-[var(--muted)]">
            The referenced illustration has not been supplied as an accessible
            file yet.
          </p>
        )}
      </Modal>
    </>
  );
}
