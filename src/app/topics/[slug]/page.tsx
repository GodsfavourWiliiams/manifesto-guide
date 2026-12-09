import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopicState, topics } from "@/lib/content/server";
import { parseLocale, locales } from "@/lib/locales";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = topics.find((item) => item.slug === slug);
  return { title: topic?.title ?? "Topic not found", robots: { index: false, follow: false } };
}

export default async function TopicPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const locale = parseLocale(query.lang);
  if (!locale) notFound();
  const state = getTopicState(slug, locale);
  if (state.status === "not-found") notFound();
  return <main id="main" className="mx-auto max-w-3xl space-y-6 px-6 py-16">
    <Link href="/">All topics</Link>
    <h1 className="text-3xl font-semibold">{state.topic.title}</h1>
    <p>Read, Listen, and Watch interfaces are awaiting the approved Stitch designs.</p>
    {state.status === "translation-unavailable" ? <p role="status">{locales.find((item) => item.code === locale)?.label} content is not available. No translation has been generated.</p> :
      <p role="status">The supplied English content is held for source review. Policy text will appear here after verification against the original manifesto.</p>}
    <p><Link href="/sources">Source document status</Link></p>
  </main>;
}
