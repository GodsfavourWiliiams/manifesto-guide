import { test } from "node:test";
import assert from "node:assert/strict";
import { localeContent, media, sources } from "../src/lib/content/data";
import { canPublishTopic } from "../src/lib/content/publication";
import { mediaSchema } from "../src/lib/content/schema";
import { parseLocale } from "../src/lib/locales";

test("unverified briefs cannot become publishable by flipping approval alone", () => {
  const topic = structuredClone(localeContent.en.topics[0]);
  for (const scene of topic.scenes) { scene.verification = "unverified"; for (const ref of scene.sourceReferences) { ref.verification = "unverified"; ref.pdfPages = []; } }
  const missingSources = sources.map((source) => ({ ...source, status: "missing" as const, assetId: null, sha256: null, pageCount: null }));
  assert.equal(canPublishTopic(topic, missingSources), false);
  topic.editorialStatus = "approved";
  assert.equal(canPublishTopic(topic, missingSources), false);
  for (const scene of topic.scenes) {
    scene.verification = "verified";
    for (const reference of scene.sourceReferences) { reference.verification = "verified"; reference.pdfPages = [1]; }
  }
  assert.equal(canPublishTopic(topic, missingSources), false);
  const evidence = [{ ...sources[0], status: "reviewed" as const, assetId: "manifesto-pdf", sha256: "a".repeat(64), pageCount: 80 }];
  assert.equal(canPublishTopic(topic, evidence), true);
  topic.scenes[0].sourceReferences[0].pdfPages = [81];
  assert.equal(canPublishTopic(topic, evidence), false);
});

test("unsupported and unavailable languages never become English translations", () => {
  assert.equal(parseLocale(undefined), "en");
  assert.equal(parseLocale("fr"), null);
  for (const code of ["pcm", "ha", "yo", "ig"] as const) {
    assert.equal(localeContent[code].status, "not-available");
    assert.deepEqual(localeContent[code].topics, []);
  }
});

test("media manifest rejects path traversal, remote URLs and header injection", () => {
  for (const path of ["../secret", "/etc/passwd", "https://example.com/file", "video/../../secret", "video\\secret"]) {
    assert.equal(mediaSchema.safeParse({ ...media[0], localPath: path }).success, false);
  }
  assert.equal(mediaSchema.safeParse({ ...media[0], filename: 'movie.mp4"\r\nX-Test: injected' }).success, false);
});
