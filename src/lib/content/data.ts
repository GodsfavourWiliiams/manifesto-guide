import { z } from "zod";
import topicsJson from "../../../content/topics.json";
import mediaJson from "../../../content/media.json";
import sourcesJson from "../../../content/sources.json";
import en from "../../../content/locales/en/topics.json";
import pcm from "../../../content/locales/pcm/topics.json";
import ha from "../../../content/locales/ha/topics.json";
import yo from "../../../content/locales/yo/topics.json";
import ig from "../../../content/locales/ig/topics.json";
import { localeContentSchema, mediaSchema, sourceSchema, topicSchema, type Locale } from "./schema";

// Pure data module for validation/tests. UI and routes import the server-only facade.
export const topics = z.array(topicSchema).length(9).parse(topicsJson);
export const media = z.array(mediaSchema).parse(mediaJson);
export const sources = z.array(sourceSchema).parse(sourcesJson);
export const localeContent = Object.fromEntries(
  Object.entries({ en, pcm, ha, yo, ig }).map(([key, value]) => [key, localeContentSchema.parse(value)]),
) as Record<Locale, z.infer<typeof localeContentSchema>>;
