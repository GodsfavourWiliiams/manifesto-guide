import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getExperienceMedia } from "@/lib/content/server";
import { isEditorialReview } from "@/lib/content/review";
import { idSchema } from "@/lib/content/schema";
import { serveMedia } from "@/lib/media-response";
import { staticMediaPath } from "@/lib/content/media-delivery";

async function handle(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return new Response("Not found", { status: 404 });
  const asset = getExperienceMedia(id);
  if (!asset) return new Response("Media not available", { status: 404 });
  try {
    const response = await serveMedia(request, asset, async (range) => {
      if (process.env.NODE_ENV === "development") {
        const { createReadStream } = await import("node:fs");
        const { stat } = await import("node:fs/promises");
        const { resolve } = await import("node:path");
        const { Readable } = await import("node:stream");
        const path = resolve(process.cwd(), "media", asset.localPath);
        await stat(path);
        return Readable.toWeb(createReadStream(path, range ? { start: range.offset, end: range.offset + range.length - 1 } : undefined)) as ReadableStream<Uint8Array>;
      }
      const { env } = await getCloudflareContext({ async: true });
      if (!env.ASSETS) throw new Error("Static assets binding is missing");
      const url = new URL(staticMediaPath(asset), request.url);
      const headers = new Headers();
      if (range) headers.set("Range", `bytes=${range.offset}-${range.offset + range.length - 1}`);
      const file = await env.ASSETS.fetch(new Request(url, { headers }));
      if (file.status === 404) return null;
      if (file.status !== (range ? 206 : 200)) throw new Error("Unexpected static media response");
      return file.body;
    });
    if (isEditorialReview()) response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch {
    return new Response("Media temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
export const GET = handle;
export const HEAD = handle;
