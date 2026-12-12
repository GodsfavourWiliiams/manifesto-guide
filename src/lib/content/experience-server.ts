import "server-only";
import designAssets from "../../../content/design-assets.json";
import { site } from "../site";
import { locales } from "../locales";
import type { Locale } from "./schema";
import type {
  Availability,
  Experience,
  Film,
  Picture,
  StoryScene,
} from "../experience";
import { getExperienceMedia, getExperienceState, topics } from "./server";

export function picture(id: string | null, alt?: string): Picture | null {
  const asset = id && getExperienceMedia(id);
  if (!asset) return null;
  return {
    url: `/media/${asset.localPath}`,
    alt:
      alt ?? designAssets.find((item) => item.id === id)?.alt ?? "Illustration",
  };
}
export function discoveryTopics() {
  return topics.map((topic) => ({
    ...topic,
    picture: experience(topic.slug, "en")?.poster ?? picture(`design-${topic.id}`),
  }));
}
export function experience(slug: string, locale: Locale): Experience | null {
  const state = getExperienceState(slug, locale);
  if (state.status === "not-found") return null;

  const result: Experience = {
    slug,
    title: state.topic.title,
    order: state.topic.order,
    locale,
    status: state.status,
    headline: state.topic.title,
    description:
      "Explore this illustrated topic. The original manifesto and reviewed content will be added as they become available.",
    poster: picture(`design-${slug}`),
    scenes: [],
    films: [],
  };
  if (state.status !== "available") {
    const previews = [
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
      return { label: ref.label, href: site.manifestoUrl };
    }),
    tracks: scene.audioTracks.flatMap((track) => {
      const asset = getExperienceMedia(track.audioId);
      const captions = track.captionsId ? getExperienceMedia(track.captionsId) : null;
      if (!asset) return [];
      return [
        {
          url: `/media/${asset.localPath}`,
          captionsUrl:
            captions?.mimeType === "application/json"
              ? `/media/${captions.localPath}`
              : null,
          voice: track.voiceId,
          locale: track.locale,
          duration: asset.durationSeconds,
        },
      ];
    }),
  }));
  result.poster = result.scenes[0]?.picture ?? null;
  result.films = state.content.videos.flatMap((video): Film[] => {
    const asset = getExperienceMedia(video.videoId);
    const captions = video.captionsId ? getExperienceMedia(video.captionsId) : null;
    if (!asset) return [];
    return [
      {
        chapters: video.chapters,
        url: `/media/${asset.localPath}`,
        filename: asset.filename,
        format: video.format,
        locale: video.locale,
        captionsUrl:
          captions?.mimeType === "application/json" ? `/media/${captions.localPath}` : null,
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
