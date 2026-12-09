import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localeContent } from '../src/lib/content/data';
import { isEditorialReview } from '../src/lib/content/review';
import { topicHref, parseOffset, videoPosition, videoTime } from '../src/lib/scene-navigation';

test('measured chapters round-trip scene-relative narration positions in all four films', () => {
  for (const topic of localeContent.en.topics.slice(0, 4)) {
    const chapters = topic.videos[0].chapters;
    for (const chapter of chapters) {
      const position = { sceneId: chapter.sceneId, offset: (chapter.voiceEndSeconds - chapter.voiceStartSeconds) / 2 };
      const actual = videoPosition(chapters, videoTime(chapters, position))!;
      assert.equal(actual.sceneId, position.sceneId);
      assert.ok(Math.abs(actual.offset - position.offset) < 0.001);
    }
    assert.equal(videoPosition(chapters, 0)?.sceneId, chapters[0].sceneId);
    assert.equal(videoPosition(chapters, 99999)?.sceneId, chapters.at(-1)!.sceneId);
    assert.equal(videoPosition(chapters, chapters[1].voiceStartSeconds)?.sceneId, chapters[1].sceneId);
    assert.equal(videoTime(chapters, { sceneId: chapters[0].sceneId, offset: 9999 }), chapters[0].voiceEndSeconds);
  }
});
test('deep links retain scenes and clamp invalid timestamps without inventing translations', () => {
  const href = topicHref('jobs-business', 'listen', 'yo', { sceneId: '04-jobs-scene-06', offset: 0 });
  assert.equal(href, '/topics/jobs-business?mode=listen&lang=yo&scene=04-jobs-scene-06');
  assert.equal(parseOffset('-1'), 0);
  assert.equal(parseOffset('Infinity'), 0);
  assert.equal(parseOffset('hello'), 0);
  assert.equal(parseOffset('4.5'), 4.5);
  assert.equal(videoPosition([], 0), null);
});
test('review switch cannot expose drafts in production or tests', () => {
  assert.equal(isEditorialReview('production', '1'), false);
  assert.equal(isEditorialReview('test', '1'), false);
  assert.equal(isEditorialReview('development', undefined), false);
  assert.equal(isEditorialReview('development', '1'), true);
});
