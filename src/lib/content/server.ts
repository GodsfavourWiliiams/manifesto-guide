import "server-only";
import { localeContent, media, sources, topics } from "./data";
import { isEditorialReview } from "./review";
import { canPublishTopic } from "./publication";
import type { Locale } from "./schema";

export { topics, sources };

export function getTopicState(slug: string, locale: Locale) {
  const topic = topics.find((entry) => entry.slug === slug);
  if (!topic) return { status: "not-found" as const };
  const content = localeContent[locale].topics.find((entry) => entry.topicId === topic.id);
  if (!content) return { status: "translation-unavailable" as const, topic };
  if (localeContent[locale].status !== "available" || !canPublishTopic(content, sources)) {
    return { status: "source-review-pending" as const, topic, sceneCount: content.scenes.length };
  }
  return { status: "available" as const, topic, content };
}

export function getPublishedMedia(id: string) {
  const asset = media.find((entry) => entry.id === id && entry.publication === "published");
  if (!asset) return undefined;
  if (asset.topicId) {
    const topic = topics.find((entry) => entry.id === asset.topicId);
    if (!topic || getTopicState(topic.slug, asset.locale ?? "en").status !== "available") return undefined;
  }
  return asset;
}

export function searchPublishedScenes(query: string, locale: Locale) {
  const words = query.toLocaleLowerCase().trim().split(/\s+/);
  return topics.flatMap((topic) => {
    const state = getTopicState(topic.slug, locale);
    if (state.status !== "available") return [];
    return state.content.scenes.filter((scene) => words.every((word) => `${scene.title} ${scene.readingText}`.toLocaleLowerCase().includes(word)))
      .map((scene) => ({ id: scene.id, topicId: topic.id, title: scene.title, excerpt: scene.readingText.slice(0, 180), href: `/topics/${topic.slug}?lang=${locale}#${scene.id}`, references: scene.sourceReferences }));
  }).slice(0, 30);
}

// Local editorial review is never used by search or future Q&A.
export function getExperienceState(slug: string, locale: Locale) {
  const state = getTopicState(slug, locale);
  if (!isEditorialReview() || state.status !== "source-review-pending") return state;
  const content = localeContent[locale].topics.find((entry) => entry.topicId === state.topic.id);
  if (!content?.videos.some((video) => video.chapters.length)) return state;
  return { status: "available" as const, topic: state.topic, content };
}
export function getExperienceMedia(id: string) {
  if (!isEditorialReview()) return getPublishedMedia(id);
  return media.find((asset) => asset.id === id);
}
