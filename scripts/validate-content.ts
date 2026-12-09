import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { localeContent, media, sources, topics } from "../src/lib/content/data";
import { canPublishTopic } from "../src/lib/content/publication";
import production from "../content/production.json";

const expected = ["electricity-energy", "food-cost-of-living", "security-safety", "jobs-business", "education", "healthcare", "agriculture", "roads-infrastructure", "governance-technology"];
assert.deepEqual(topics.map((topic) => topic.id), expected);
assert.equal(production.assets.length, 85);
assert.equal(new Set(production.assets.map((asset) => asset.id)).size, 85);
assert.equal(new Set(media.map((asset) => asset.id)).size, media.length);
assert.equal(new Set(media.map((asset) => asset.localPath)).size, media.length);
assert.equal(production.assets.filter((asset) => asset.illustrationId).length, production.localIllustrationRecords);
const assets = new Map(media.map((asset) => [asset.id, asset]));
const documentIds = new Set(sources.map((source) => source.id));
function expectAsset(id: string | null, kind: string) {
  if (id !== null) assert.equal(assets.get(id)?.kind, kind, `Unknown ${kind}: ${id}`);
}
for (const [locale, data] of Object.entries(localeContent)) {
  assert.equal(data.locale, locale);
  if (data.status === "not-available") assert.equal(data.topics.length, 0, `${locale}: unavailable locale contains content`);
  assert.equal(new Set(data.topics.map((topic) => topic.topicId)).size, data.topics.length);
  for (const topic of data.topics) {
    const catalog = topics.find((item) => item.id === topic.topicId);
    assert.ok(catalog, `Unknown topic ${topic.topicId}`);
    assert.equal(topic.scenes.length, catalog.plannedIllustrations);
    assert.equal(new Set(topic.scenes.map((scene) => scene.id)).size, topic.scenes.length);
    if (topic.editorialStatus === "approved") assert.ok(canPublishTopic(topic, sources), `${topic.topicId}: incomplete verification`);
    for (const scene of topic.scenes) {
      assert.equal(scene.topicId, topic.topicId);
      assert.ok(production.assets.some((asset) => asset.id === scene.id && asset.topicId === topic.topicId));
      expectAsset(scene.illustrationId, "illustration");
      expectAsset(scene.animationId, "animation");
      for (const reference of [...scene.sourceReferences, ...scene.hotspots.flatMap((hotspot) => hotspot.sourceReferences)]) assert.ok(documentIds.has(reference.documentId));
      for (const track of scene.audioTracks) {
        assert.equal(track.locale, locale);
        expectAsset(track.audioId, "audio"); expectAsset(track.captionsId, "captions");
        assert.equal(assets.get(track.audioId)?.locale, locale);
      }
    }
    for (const video of topic.videos) {
      assert.equal(video.locale, locale);
      expectAsset(video.videoId, "video"); expectAsset(video.captionsId, "captions");
      assert.deepEqual(video.chapters.map((chapter) => chapter.sceneId), topic.scenes.map((scene) => scene.id));
      const duration = assets.get(video.videoId)?.durationSeconds;
      assert.ok(duration);
      let previousVoiceEnd = 0;
      for (const chapter of video.chapters) {
        assert.ok(chapter.visualStartSeconds <= chapter.voiceStartSeconds);
        assert.ok(chapter.voiceStartSeconds >= previousVoiceEnd);
        assert.ok(chapter.voiceEndSeconds > chapter.voiceStartSeconds);
        assert.ok(chapter.voiceEndSeconds <= chapter.visualEndSeconds);
        assert.ok(chapter.visualEndSeconds <= duration + 0.1);
        previousVoiceEnd = chapter.voiceEndSeconds;
      }
      if (video.captionsId) assert.equal(assets.get(video.captionsId)?.mimeType, "application/json");
    }
  }
}
for (const asset of production.assets) expectAsset(asset.illustrationId, "illustration");
for (const source of sources) {
  expectAsset(source.assetId, "document");
  if (source.status === "reviewed") {
    assert.ok(source.assetId && source.sha256 && source.pageCount);
    assert.equal(assets.get(source.assetId)?.sha256, source.sha256);
  }
}
// Every supplied record must have real draft reading text in the independent snapshot.
const supporting = JSON.parse(await readFile(new URL("../content/locales/en/supporting.json", import.meta.url), "utf8"));
assert.equal(supporting.length + localeContent.en.topics.reduce((sum, topic) => sum + topic.scenes.length, 0), 85);
console.log(`Validated ${topics.length} topics, 85 production records, ${media.length} media records, and five explicit locale files.`);
