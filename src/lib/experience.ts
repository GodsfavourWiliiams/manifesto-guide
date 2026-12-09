import type { Locale } from "./content/schema";
import type { z } from "zod";
import type { chapterSchema } from "./content/schema";

export type Mode = "read" | "listen" | "watch";
export type Picture = { url: string; alt: string };
export type Track = {
  url: string;
  captionsUrl: string | null;
  voice: string;
  locale: Locale;
  duration: number | null;
};
export type Reference = { label: string; href: string | null };
export type StoryScene = {
  id: string;
  title: string;
  text: string;
  description: string;
  picture: Picture | null;
  references: Reference[];
  tracks: Track[];
  hotspots: {
    id: string;
    x: number;
    y: number;
    label: string;
    explanation: string;
  }[];
};
export type Film = {
  chapters: z.infer<typeof chapterSchema>[];
  url: string;
  filename: string;
  format: "landscape" | "portrait" | "square";
  locale: Locale;
  captionsUrl: string | null;
  duration: number | null;
  bytes: number;
  width: number | null;
};
export type Experience = {
  slug: string;
  title: string;
  order: number;
  locale: Locale;
  status: "available" | "source-review-pending" | "translation-unavailable";
  headline: string;
  description: string;
  scenes: StoryScene[];
  films: Film[];
  poster: Picture | null;
};
export type Availability = {
  code: Locale;
  text: boolean;
  audio: boolean;
  video: boolean;
  captions: boolean;
};
export type DiscoveryTopic = {
  id: string;
  slug: string;
  title: string;
  order: number;
  picture: Picture | null;
};

export function formatTime(seconds: number) {
  const value = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}
export function clampTime(value: number, duration: number) {
  return Math.max(
    0,
    Math.min(
      Number.isFinite(duration) ? duration : 0,
      Number.isFinite(value) ? value : 0,
    ),
  );
}
export type Caption = { startMs: number; endMs: number; text: string };
export function activeCaption(captions: Caption[], seconds: number) {
  return captions.findIndex(
    (caption) =>
      caption.startMs <= seconds * 1000 && caption.endMs > seconds * 1000,
  );
}
