"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Experience } from "@/lib/experience";
import { usePreferences } from "./animation-provider";
import { Artwork, Icon, Modal } from "./ui";

export function ReadExperience({
  topic,
  onProgress,
}: {
  topic: Experience;
  onProgress: (progress: number) => void;
}) {
  const [active, setActive] = useState(0);
  const [hotspot, setHotspot] = useState<string | null>(null);
  const [altOpen, setAltOpen] = useState(false);
  const story = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePreferences();
  const scene = topic.scenes[active];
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
  }, [topic.scenes, onProgress]);
  const selectedHotspot = scene.hotspots.find((item) => item.id === hotspot);
  function jump(index: number) {
    setActive(index);
    setHotspot(null);
    document.getElementById(topic.scenes[index].id)?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }
  return (
    <>
      <section className="read-opener">
        <div className="page-shell read-opener-grid">
          <div>
            <span className="eyebrow">
              Topic {String(topic.order).padStart(2, "0")} · Illustrated visual
              story
            </span>
            <h1>{topic.headline}</h1>
            <p>{topic.description}</p>
          </div>
          <div className="story-facts">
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
      <main id="main" className="page-shell reading-layout">
        <div className="sticky-stage">
          <div className="scene-stage">
            <AnimatePresence initial={false} mode="sync">
              <motion.div
                key={scene.id}
                className="scene-picture"
                initial={{ opacity: reducedMotion ? 1 : 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: reducedMotion ? 1 : 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.38 }}
              >
                <Artwork picture={scene.picture} priority />
              </motion.div>
            </AnimatePresence>
            <div className="stage-scrim" />
            {scene.picture &&
              scene.hotspots.map((pin) => (
                <button
                  key={pin.id}
                  className={`hotspot ${hotspot === pin.id ? "is-active" : ""}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  aria-pressed={hotspot === pin.id}
                  aria-controls="stage-caption"
                  onClick={() => setHotspot(hotspot === pin.id ? null : pin.id)}
                >
                  {pin.label}
                </button>
              ))}
            <div className="stage-caption">
              <div>
                <span className="eyebrow">
                  Scene {String(active + 1).padStart(2, "0")} of{" "}
                  {String(topic.scenes.length).padStart(2, "0")} ·{" "}
                  {topic.status === "available" ? "Illustrated" : "Preview"}
                </span>
                <p id="stage-caption" aria-live="polite">
                  {selectedHotspot?.explanation ?? scene.description}
                </p>
              </div>
              <button className="pill" onClick={() => setAltOpen(true)}>
                Text alt
              </button>
            </div>
          </div>
          <div className="scene-navigation">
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
        <div className="narrative" ref={story}>
          {topic.scenes.map((item, index) => (
            <section
              key={item.id}
              id={item.id}
              data-scene={index}
              className="story-section"
            >
              <div className="story-section-heading">
                <span className="eyebrow">
                  {String(index + 1).padStart(2, "0")} ·{" "}
                  {topic.status === "available"
                    ? "The proposal"
                    : "Illustration preview"}
                </span>
                <button
                  onClick={() => {
                    setActive(index);
                    setHotspot(null);
                  }}
                  className="text-link"
                >
                  Focus scene
                </button>
              </div>
              <h2>{item.title}</h2>
              <p className="reading-text">{item.text}</p>
              <div className="source-divider">
                <span className="eyebrow">
                  {topic.status === "available"
                    ? "Original manifesto"
                    : "Source status"}
                </span>
                {item.references.length ? (
                  item.references.map((reference, index) =>
                    reference.href ? (
                      <a
                        key={index}
                        className="source-pill"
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
              <details className="editorial-disclosure">
                <summary>
                  Read source and illustration notes <Icon name="expand_more" />
                </summary>
                <p>{item.description}</p>
                <Link href="/sources" className="text-link">
                  Open source document status
                </Link>
              </details>
              {index === topic.scenes.length - 1 && (
                <div className="continue-story">
                  <div>
                    <span className="eyebrow">Continue the story</span>
                    <h3>Watch or listen to this topic</h3>
                  </div>
                  <div>
                    <Link
                      className="pill pill-gold"
                      href={`/topics/${topic.slug}?mode=watch&lang=${topic.locale}`}
                    >
                      Watch
                    </Link>
                    <Link
                      className="pill"
                      href={`/topics/${topic.slug}?mode=listen&lang=${topic.locale}`}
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
          <p className="panel-note">
            The referenced illustration has not been supplied as an accessible
            file yet.
          </p>
        )}
      </Modal>
    </>
  );
}
