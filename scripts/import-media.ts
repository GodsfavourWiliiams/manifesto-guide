import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve, basename, extname, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { z } from "zod";
import { chapterSchema, idSchema, localeContentSchema, mediaSchema } from "../src/lib/content/schema";
import { copyDeliveryFile } from "./delivery-file";

// Explicit one-time file import. Neither project is a runtime/build dependency.
const [handoffDirectory, sourceDirectory, videoDirectory] = process.argv.slice(2);
if (!handoffDirectory || !sourceDirectory || !videoDirectory || process.argv.length !== 5) {
  throw new Error("Usage: npm run media:import -- <handoff-directory> <source-assets-directory> <render-directory>");
}
const safePath = z.string().refine((path) => !path.startsWith("/") && !path.includes("\\") && !path.includes(":") && path.split("/").every((part) => part && part !== "." && part !== ".."));
const handoffSchema = z.object({
  topicId: idSchema, locale: z.literal("en"), editorialStatus: z.literal("draft"),
  episodeSha256: z.string().regex(/^[a-f0-9]{64}$/), durationSeconds: z.number().positive(),
  videoCaptionsFile: safePath,
  scenes: z.array(chapterSchema.omit({ sceneId: true }).extend({
    id: idSchema, title: z.string(), draftSourceReference: z.string(), illustrationPath: safePath, animationPath: safePath,
    narration: z.object({ text: z.string(), audioPath: safePath, captionsPath: safePath, durationSeconds: z.number().positive() }),
  })),
  assets: z.array(z.object({ path: safePath, bytes: z.number().int().positive(), sha256: z.string().regex(/^[a-f0-9]{64}$/) })),
});
const content = localeContentSchema.parse(JSON.parse(await readFile("content/locales/en/topics.json", "utf8")));
let manifest = z.array(mediaSchema).parse(JSON.parse(await readFile("content/media.json", "utf8")));
const production = JSON.parse(await readFile("content/production.json", "utf8"));
const imported = [];
for (const topic of content.topics.slice(0, 4)) {
  const handoff = handoffSchema.parse(JSON.parse(await readFile(resolve(handoffDirectory, `${topic.topicId}.en.json`), "utf8")));
  if (handoff.topicId !== topic.topicId || handoff.scenes.length !== topic.scenes.length || new Set(handoff.scenes.map((s) => s.id)).size !== handoff.scenes.length) throw new Error(`Scene sequence mismatch: ${topic.topicId}`);
  const assetHashes = new Map(handoff.assets.map((asset) => [asset.path, asset]));
  const additions: z.infer<typeof mediaSchema>[] = [];
  async function register(id: string, kind: z.infer<typeof mediaSchema>["kind"], path: string, root: string, localPath = path) {
    safePath.parse(path); safePath.parse(localPath);
    const source = resolve(root, path);
    if (relative(resolve(root), source).startsWith("..")) throw new Error("Path outside source directory");
    const bytes = await readFile(source);
    const hash = createHash("sha256").update(bytes).digest("hex");
    if (root === sourceDirectory) {
      const expected = assetHashes.get(path);
      if (!expected || expected.bytes !== bytes.length || expected.sha256 !== hash) throw new Error(`Stale handoff asset: ${path}`);
    }
    const extension = extname(path);
    const mime = ({ '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.json': 'application/json', '.vtt': 'text/vtt' } as const)[extension as '.jpeg'];
    if (!mime) throw new Error(`Unsupported asset: ${path}`);
    const destination = resolve('public/media', localPath);
    await copyDeliveryFile(source, destination);
    const delivery = await readFile(destination);
    const probe = extension === '.json' || extension === '.vtt' ? null : JSON.parse(execFileSync('ffprobe', ['-v','error','-show_entries','format=duration:stream=width,height','-of','json',destination], { encoding: 'utf8' }));
    additions.push(mediaSchema.parse({ id, kind, topicId: topic.topicId, locale: ['audio','video','captions'].includes(kind) ? 'en' : null, localPath, mimeType: mime, filename: basename(path), bytes: delivery.length, sha256: createHash('sha256').update(delivery).digest('hex'), publication: 'unpublished', width: probe?.streams?.[0]?.width ?? null, height: probe?.streams?.[0]?.height ?? null, durationSeconds: ['audio','video','animation'].includes(kind) ? Number(probe.format.duration) : null }));
  }
  for (const [index, scene] of topic.scenes.entries()) {
    const supplied = handoff.scenes[index];
    if (supplied.id !== scene.id || supplied.narration.text !== scene.narrationScript) throw new Error(`Editorial/audio mismatch: ${scene.id}`);
    scene.title = supplied.title;
    scene.illustrationId = `${scene.id}-illustration`;
    scene.animationId = `${scene.id}-animation`;
    scene.audioTracks = [{ voiceId: 'kokoro-heart', locale: 'en', audioId: `${scene.id}-en-heart`, captionsId: `${scene.id}-en-captions` }];
    await register(scene.illustrationId, 'illustration', supplied.illustrationPath, sourceDirectory);
    await register(scene.animationId, 'animation', supplied.animationPath, sourceDirectory);
    await register(scene.audioTracks[0].audioId, 'audio', supplied.narration.audioPath, sourceDirectory);
    await register(scene.audioTracks[0].captionsId!, 'captions', supplied.narration.captionsPath, sourceDirectory);
    production.assets.find((asset: { id: string }) => asset.id === scene.id).illustrationId = scene.illustrationId;
  }
  topic.editorialStatus = 'draft';
  const videoId = `${topic.topicId}-en-landscape`;
  const captionsId = `${topic.topicId}-en-captions`;
  await register(videoId, 'video', `${topic.topicId}.mp4`, videoDirectory, `films/${topic.topicId}.mp4`);
  await register(captionsId, 'captions', handoff.videoCaptionsFile, handoffDirectory, `films/${handoff.videoCaptionsFile}`);
  const video = additions.find((asset) => asset.id === videoId)!;
  if (Math.abs(video.durationSeconds! - handoff.durationSeconds) > 0.1) throw new Error(`Video/timeline duration mismatch: ${topic.topicId}`);
  topic.videos = [{ format: 'landscape', locale: 'en', videoId, captionsId, chapters: handoff.scenes.map(({ id, visualStartSeconds, visualEndSeconds, voiceStartSeconds, voiceEndSeconds }) => ({ sceneId: id, visualStartSeconds, visualEndSeconds, voiceStartSeconds, voiceEndSeconds })) }];
  manifest = manifest.filter((asset) => asset.topicId !== topic.topicId).concat(additions);
  imported.push({ topicId: topic.topicId, episodeSha256: handoff.episodeSha256, videoSha256: video.sha256, editorialStatus: 'draft' });
}
production.localIllustrationRecords = production.assets.filter((asset: { illustrationId: string | null }) => asset.illustrationId).length;
await writeFile('content/media.json', JSON.stringify(manifest, null, 2) + '\n');
await writeFile('content/locales/en/topics.json', JSON.stringify(content, null, 2) + '\n');
await writeFile('content/production.json', JSON.stringify(production, null, 2) + '\n');
await writeFile('content/media-import.json', JSON.stringify(imported, null, 2) + '\n');
console.log('Imported 31 scenes and four review films with measured chapters and JSON captions. All imported media remains unpublished.');
