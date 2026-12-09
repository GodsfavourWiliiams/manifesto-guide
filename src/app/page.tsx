import { notFound } from "next/navigation";
import { HomeDiscovery } from "@/components/home-discovery";
import {
  discoveryTopics,
  picture,
} from "@/lib/content/experience-server";
import { parseLocale } from "@/lib/locales";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const query = await searchParams;
  const locale = parseLocale(query.lang);
  if (!locale) notFound();
  return (
    <HomeDiscovery
      topics={discoveryTopics()}
      hero={picture("design-home")}

      locale={locale}
    />
  );
}
