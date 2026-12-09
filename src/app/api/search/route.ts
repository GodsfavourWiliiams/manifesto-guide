import { NextRequest, NextResponse } from "next/server";
import { parseLocale } from "@/lib/locales";
import { searchPublishedScenes } from "@/lib/content/server";

export function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const locale = parseLocale(request.nextUrl.searchParams.get("lang") ?? undefined);
  if (!locale || query.length < 2 || query.length > 120) {
    return NextResponse.json({ error: "Use a supported language and a query of 2–120 characters." }, { status: 400 });
  }
  return NextResponse.json({ locale, results: searchPublishedScenes(query, locale) }, { headers: { "Cache-Control": "no-store" } });
}
