import type { Film, Mode } from "./experience";
import type { Locale } from "./content/schema";

export type ScenePosition = { sceneId: string; offset: number };
export function parseOffset(value: string | undefined): number {
  const number = Number(value ?? 0);
  return Number.isFinite(number) && number >= 0 ? Math.min(number, 86400) : 0;
}
export function topicHref(slug: string, mode: Mode, locale: Locale, position?: ScenePosition) {
  const query = new URLSearchParams({ mode, lang: locale });
  if (position?.sceneId) {
    query.set("scene", position.sceneId);
    if (mode !== "read" && position.offset > 0) query.set("offset", position.offset.toFixed(3));
  }
  return `/topics/${slug}?${query}`;
}
export function videoPosition(chapters: Film["chapters"], seconds: number): ScenePosition | null {
  if (!chapters.length) return null;
  const chapter = chapters.findLast((item) => seconds >= item.voiceStartSeconds) ?? chapters[0];
  return { sceneId: chapter.sceneId, offset: Math.max(0, Math.min(seconds - chapter.voiceStartSeconds, chapter.voiceEndSeconds - chapter.voiceStartSeconds)) };
}
export function videoTime(chapters: Film["chapters"], position: ScenePosition): number {
  const chapter = chapters.find((item) => item.sceneId === position.sceneId);
  return chapter ? chapter.voiceStartSeconds + Math.max(0, Math.min(position.offset, chapter.voiceEndSeconds - chapter.voiceStartSeconds)) : 0;
}
