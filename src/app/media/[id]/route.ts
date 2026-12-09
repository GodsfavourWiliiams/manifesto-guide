import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getExperienceMedia } from "@/lib/content/server";
import { isEditorialReview } from "@/lib/content/review";
import { idSchema } from "@/lib/content/schema";
import { serveMedia } from "@/lib/media-response";

async function handle(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return new Response("Not found", { status: 404 });
  const asset = getExperienceMedia(id);
  if (!asset) return new Response("Media not available", { status: 404 });
  try {
    const { env } = await getCloudflareContext({ async: true });
    if (!env.MEDIA) return new Response("Media storage is not configured", { status: 503 });
    const response = await serveMedia(request, asset, env.MEDIA);
    if (isEditorialReview()) response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch {
    return new Response("Media temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
export const GET = handle;
export const HEAD = handle;
