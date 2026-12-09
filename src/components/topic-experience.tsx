"use client";
import { useRef, useState } from "react";
import type { Availability, Experience, Mode } from "@/lib/experience";
import { useEntrance } from "./use-entrance";
import { FloatingShare } from "./floating-share";
import { TopicHeader } from "./topic-header";
import { ReadExperience } from "./read-experience";
import { ListenExperience } from "./listen-experience";
import { WatchExperience } from "./watch-experience";

export function TopicExperience({
  topic,
  mode,
  available,
}: {
  topic: Experience;
  mode: Mode;
  available: Availability[];
}) {
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, mode);
  const [progress, setProgress] = useState(0);
  return (
    <div ref={root} className={`experience min-h-dvh pb-22 [&.experience-listen]:bg-deep-forest [&.experience-listen]:text-white [&.experience-listen]:flex [&.experience-listen]:flex-col [&.experience-listen]:pb-37.5 [&.experience-watch]:bg-deep-ink [&.experience-watch]:text-warm-ivory md:[&.experience-listen_.share-launcher]:bottom-32.5 max-md:[&.experience-listen]:[padding-bottom:calc(300px_+_env(safe-area-inset-bottom))] max-md:[&.experience-listen_.share-launcher]:[bottom:calc(240px_+_env(safe-area-inset-bottom))] max-md:[&.experience-watch]:flex max-md:[&.experience-watch]:h-dvh max-md:[&.experience-watch]:min-h-0 max-md:[&.experience-watch]:flex-col max-md:[&.experience-watch]:overflow-hidden max-md:[&.experience-watch]:pb-0 max-md:[&.experience-watch>.masthead]:shrink-0 max-md:[&.experience-watch_.share-launcher]:bottom-[calc(212px+env(safe-area-inset-bottom))] experience-${mode}`}>
      <TopicHeader topic={topic} mode={mode} progress={progress} />
      {mode === "read" ? (
        <ReadExperience topic={topic} onProgress={setProgress} />
      ) : mode === "listen" ? (
        <ListenExperience topic={topic} available={available} />
      ) : (
        <WatchExperience topic={topic} available={available} />
      )}
      <FloatingShare title={topic.title} films={topic.films} poster={topic.poster} />
    </div>
  );
}
