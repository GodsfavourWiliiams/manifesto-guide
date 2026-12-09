import type { MediaAsset } from "./schema";
import { canPublishTopic } from "./publication";
import { localeContent, topics, sources } from "./data";

export const MAX_STATIC_MEDIA_BYTES = 25 * 1024 * 1024;

export function canDeliverMedia(asset: MediaAsset): boolean {
  if (asset.publication !== "published") return false;
  if (!asset.topicId) return true;
  const catalog = topics.find((topic) => topic.id === asset.topicId);
  const locale = localeContent[asset.locale ?? "en"];
  const topic = locale.topics.find((entry) => entry.topicId === catalog?.id);
  return locale.status === "available" && !!topic && canPublishTopic(topic, sources);
}

export function staticMediaPath(asset: MediaAsset): string {
  return `/media-content/${asset.id}/${asset.sha256}/${asset.filename}`;
}
