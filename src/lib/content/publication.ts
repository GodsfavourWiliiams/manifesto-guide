import type { SourceDocument, TopicContent } from "./schema";

export function canPublishTopic(topic: TopicContent, sources: SourceDocument[]): boolean {
  if (topic.editorialStatus !== "approved" || topic.scenes.length === 0) return false;
  return topic.scenes.every((scene) => scene.verification === "verified" &&
    [...scene.sourceReferences, ...scene.hotspots.flatMap((hotspot) => hotspot.sourceReferences)].every((reference) => {
      const source = sources.find((document) => document.id === reference.documentId);
      return reference.verification === "verified" && reference.pdfPages.length > 0 &&
        source?.status === "reviewed" && !!source.assetId && !!source.sha256 && !!source.pageCount &&
        reference.pdfPages.every((page) => page <= source.pageCount!);
    }));
}
