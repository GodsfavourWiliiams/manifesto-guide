import { z } from "zod";

export const localeSchema = z.enum(["en", "pcm", "ha", "yo", "ig"]);
export type Locale = z.infer<typeof localeSchema>;
export const idSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const relativePath = z.string().min(1).refine(
  (path) => !path.startsWith("/") && !path.includes("\\") && !path.includes(":") && path.split("/").every((part) => part !== ".." && part !== "." && part !== ""),
  "Expected a safe relative path",
);
export const verificationSchema = z.enum(["unverified", "verified"]);
export const chapterSchema = z.strictObject({
  sceneId: idSchema,
  visualStartSeconds: z.number().nonnegative(),
  visualEndSeconds: z.number().positive(),
  voiceStartSeconds: z.number().nonnegative(),
  voiceEndSeconds: z.number().positive(),
});
export const referenceSchema = z.strictObject({
  documentId: idSchema,
  label: z.string().min(1),
  pdfPages: z.array(z.number().int().positive()),
  verification: verificationSchema,
});
export const hotspotSchema = z.strictObject({
  id: idSchema,
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  label: z.string().min(1),
  explanation: z.string().min(1),
  sourceReferences: z.array(referenceSchema).min(1),
});
export const sceneSchema = z.strictObject({
  id: idSchema,
  topicId: idSchema,
  title: z.string().min(1),
  readingText: z.string().min(1),
  narrationScript: z.string().min(1),
  accessibleDescription: z.string().min(1),
  sourceReferences: z.array(referenceSchema).min(1),
  illustrationId: idSchema.nullable(),
  animationId: idSchema.nullable(),
  audioTracks: z.array(z.strictObject({ voiceId: idSchema, locale: localeSchema, audioId: idSchema, captionsId: idSchema.nullable() })),
  hotspots: z.array(hotspotSchema),
  hotspotDraftSubjects: z.array(z.string()),
  claimType: z.enum(["proposal", "historical-claim", "established-fact", "illustrative-example"]),
  verification: verificationSchema,
});
export const topicContentSchema = z.strictObject({
  topicId: idSchema,
  title: z.string().min(1),
  editorialStatus: z.enum(["draft", "approved"]),
  scenes: z.array(sceneSchema),
  videos: z.array(z.strictObject({
    format: z.enum(["landscape", "portrait", "square"]), locale: localeSchema,
    videoId: idSchema, captionsId: idSchema.nullable(),
    chapters: z.array(chapterSchema),
  })),
});
export const localeContentSchema = z.strictObject({
  locale: localeSchema,
  status: z.enum(["draft", "available", "not-available"]),
  topics: z.array(topicContentSchema),
});
export const topicSchema = z.strictObject({
  id: idSchema, slug: idSchema, title: z.string().min(1),
  plannedIllustrations: z.number().int().positive(), order: z.number().int().positive(),
});
export const mediaSchema = z.strictObject({
  id: idSchema,
  kind: z.enum(["illustration", "animation", "audio", "video", "captions", "document"]),
  topicId: idSchema.nullable(), locale: localeSchema.nullable(),
  r2Key: relativePath, localPath: relativePath,
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "audio/wav", "audio/mpeg", "video/mp4", "text/vtt", "application/json", "application/x-subrip", "application/pdf"]),
  filename: z.string().regex(/^[a-zA-Z0-9_.-]+$/),
  bytes: z.number().int().positive(), sha256: z.string().regex(/^[a-f0-9]{64}$/),
  publication: z.enum(["unpublished", "published"]),
  width: z.number().int().positive().nullable(), height: z.number().int().positive().nullable(),
  durationSeconds: z.number().positive().nullable(),
});
export const sourceSchema = z.strictObject({
  id: idSchema, title: z.string(), status: z.enum(["missing", "reviewed"]),
  assetId: idSchema.nullable(), sha256: z.string().regex(/^[a-f0-9]{64}$/).nullable(),
  pageCount: z.number().int().positive().nullable(),
});
export type TopicContent = z.infer<typeof topicContentSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type MediaAsset = z.infer<typeof mediaSchema>;
export type SourceDocument = z.infer<typeof sourceSchema>;
