import { localeSchema, type Locale } from "./content/schema";

export const locales: { code: Locale; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "pcm", label: "Nigerian Pidgin", nativeLabel: "Naijá" },
  { code: "ha", label: "Hausa", nativeLabel: "Hausa" },
  { code: "yo", label: "Yoruba", nativeLabel: "Yorùbá" },
  { code: "ig", label: "Igbo", nativeLabel: "Igbo" },
];
export function parseLocale(value: string | undefined): Locale | null {
  if (value === undefined) return "en";
  const result = localeSchema.safeParse(value);
  return result.success ? result.data : null;
}
