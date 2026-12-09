import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { topics } from "@/lib/content/server";
import { experience, availability } from "@/lib/content/experience-server";
import { parseLocale } from "@/lib/locales";
import { parseOffset } from "@/lib/scene-navigation";
import { TopicExperience } from "@/components/topic-experience";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string; mode?: string; scene?: string; offset?: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = topics.find((item) => item.slug === slug);
  return {
    title: topic?.title ?? "Topic not found",
    robots: { index: false, follow: false },
  };
}

export default async function TopicPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const locale = parseLocale(query.lang);
  if (!locale) notFound();
  const mode = query.mode ?? "read";
  if (mode !== "read" && mode !== "listen" && mode !== "watch") notFound();
  const topic = experience(slug, locale);
  if (!topic) notFound();
  return (
    <TopicExperience
      key={`${slug}-${locale}-${mode}-${query.scene ?? ""}-${query.offset ?? ""}`}
      initialPosition={{ sceneId: query.scene ?? "", offset: parseOffset(query.offset) }}
      topic={topic}
      mode={mode}
      available={availability(slug)}
    />
  );
}
