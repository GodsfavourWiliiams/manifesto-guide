"use client";
import { useRef, useState } from "react";
import type { Availability, Experience, Mode } from "@/lib/experience";
import { useEntrance } from "./use-entrance";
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
    <div ref={root} className={`experience experience-${mode}`}>
      <TopicHeader topic={topic} mode={mode} progress={progress} />
      {mode === "read" ? (
        <ReadExperience topic={topic} onProgress={setProgress} />
      ) : mode === "listen" ? (
        <ListenExperience topic={topic} available={available} />
      ) : (
        <WatchExperience topic={topic} available={available} />
      )}
    </div>
  );
}
