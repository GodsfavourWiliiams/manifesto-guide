import "server-only";
import designAssets from "../../../content/design-assets.json";
import presentation from "../../../content/presentation.json";
import { locales } from "../locales";
import type { Locale } from "./schema";
import type {
  Availability,
  Experience,
  Film,
  Picture,
  StoryScene,
} from "../experience";
import { getPublishedMedia, getTopicState, sources, topics } from "./server";

export function picture(id: string | null, alt?: string): Picture | null {
  const asset = id && getPublishedMedia(id);
  if (!asset) return null;
  return {
    url: `/media/${asset.id}`,
    alt:
      alt ?? designAssets.find((item) => item.id === id)?.alt ?? "Illustration",
  };
}
export function discoveryTopics() {
  return topics.map((topic) => ({
    ...topic,
    picture: picture(`design-${topic.id}`),
  }));
}
export function experience(slug: string, locale: Locale): Experience | null {
  const state = getTopicState(slug, locale);
  if (state.status === "not-found") return null;
  const design = slug === "electricity-energy" ? presentation[slug] : null;
  const result: Experience = {
    slug,
    title: state.topic.title,
    order: state.topic.order,
    locale,
    status: state.status,
    headline: design?.headline ?? state.topic.title,
    description:
      design?.description ??
      "Explore this illustrated topic. The original manifesto and reviewed content will be added as they become available.",
    poster: picture(design?.poster ?? `design-${slug}`),
    scenes: [],
    films: [],
  };
  if (state.status !== "available") {
    const previews = design?.scenes ?? [
      {
        id: "overview",
        title: state.topic.title,
        picture: `design-${slug}`,
        description:
          "Illustration preview. Reviewed reading content is not yet available.",
        hotspots: [],
      },
    ];
    result.scenes = previews.map((scene) => ({
      id: `preview-${scene.id}`,
      title: scene.title,
      text:
        state.status === "translation-unavailable"
          ? "This translation is not available yet. Choose another language to check its availability."
          : "The supplied policy draft is awaiting verification against the original manifesto. Figures, targets and explanatory text will appear here after source review.",
      description: scene.description,
      picture: picture(scene.picture),
      references: [],
      tracks: [],
      hotspots: scene.hotspots,
    }));
    return result;
  }
  result.description =
    "An independent illustrated guide to the proposals, with references to the original manifesto.";
  result.scenes = state.content.scenes.map((scene): StoryScene => ({
    id: scene.id,
    title: scene.title,
    text: scene.readingText,
    description: scene.accessibleDescription,
    picture: picture(scene.illustrationId, scene.accessibleDescription),
    hotspots: scene.hotspots,
    references: scene.sourceReferences.map((ref) => {
      const source = sources.find((item) => item.id === ref.documentId);
      const asset = source?.assetId && getPublishedMedia(source.assetId);
      return {
        label: ref.label,
        href: asset ? `/media/${asset.id}#page=${ref.pdfPages[0]}` : null,
      };
    }),
    tracks: scene.audioTracks.flatMap((track) => {
      const asset = getPublishedMedia(track.audioId);
      const captions = track.captionsId ? getPublishedMedia(track.captionsId) : null;
      if (!asset) return [];
      return [
        {
          url: `/media/${asset.id}`,
          captionsUrl:
            captions?.mimeType === "application/json"
              ? `/media/${captions.id}`
              : null,
          voice: track.voiceId,
          locale: track.locale,
          duration: asset.durationSeconds,
        },
      ];
    }),
  }));
  result.films = state.content.videos.flatMap((video): Film[] => {
    const asset = getPublishedMedia(video.videoId);
    const captions = video.captionsId ? getPublishedMedia(video.captionsId) : null;
    if (!asset) return [];
    return [
      {
        url: `/media/${asset.id}`,
        filename: asset.filename,
        format: video.format,
        locale: video.locale,
        captionsUrl:
          captions?.mimeType === "text/vtt" ? `/media/${captions.id}` : null,
        duration: asset.durationSeconds,
        bytes: asset.bytes,
        width: asset.width,
      },
    ];
  });
  return result;
}
export function availability(slug?: string): Availability[] {
  return locales.map(({ code }) => {
    const values = (slug ? [slug] : topics.map((topic) => topic.slug))
      .map((id) => experience(id, code))
      .filter((item) => item?.status === "available");
    return {
      code,
      text: values.length > 0,
      audio: values.some((item) =>
        item!.scenes.some((scene) => scene.tracks.length > 0),
      ),
      video: values.some((item) => item!.films.length > 0),
      captions: values.some(
        (item) =>
          item!.films.some((film) => film.captionsUrl) ||
          item!.scenes.some((scene) =>
            scene.tracks.some((track) => track.captionsUrl),
          ),
      ),
    };
  });
}
