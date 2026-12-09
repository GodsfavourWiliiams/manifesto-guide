"use client";
import { useCallback, useRef, useState } from "react";
import { topicHref, type ScenePosition } from "@/lib/scene-navigation";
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
  initialPosition,
}: {
  topic: Experience;
  mode: Mode;
  available: Availability[];
  initialPosition: ScenePosition;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, mode);
  const [progress, setProgress] = useState(0);
  const [position, setPosition] = useState<ScenePosition>(() => ({
    sceneId: topic.scenes.some((scene) => scene.id === initialPosition.sceneId) ? initialPosition.sceneId : topic.scenes[0].id,
    offset: topic.scenes.some((scene) => scene.id === initialPosition.sceneId) ? initialPosition.offset : 0,
  }));
  const reportPosition = useCallback((next: ScenePosition) => setPosition((current) => current.sceneId === next.sceneId && current.offset === next.offset ? current : next), []);
  const href = (nextMode: Mode) => topicHref(topic.slug, nextMode, topic.locale, position);
  return (
    <div ref={root} className={`experience min-h-dvh ${mode === "listen" ? "experience-listen flex flex-col bg-deep-forest pb-[calc(250px+env(safe-area-inset-bottom))] text-white md:pb-40" : mode === "watch" ? "experience-watch bg-deep-ink pb-12 text-warm-ivory" : "pb-22"}`}>
      <TopicHeader topic={topic} mode={mode} progress={progress} position={position} />
      {mode === "read" ? (
        <ReadExperience topic={topic} initialScene={initialPosition.sceneId} onPosition={reportPosition} onProgress={setProgress} modeHref={href} />
      ) : mode === "listen" ? (
        <ListenExperience topic={topic} available={available} initialPosition={position} onPosition={reportPosition} />
      ) : (
        <WatchExperience topic={topic} initialPosition={initialPosition.sceneId ? position : null} onPosition={reportPosition} />
      )}
      {mode === "read" && <FloatingShare title={topic.title} films={topic.films} poster={topic.poster} />}
    </div>
  );
}
