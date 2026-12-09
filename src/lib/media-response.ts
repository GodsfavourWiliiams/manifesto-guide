import type { MediaAsset } from "./content/schema";

export type ByteRange = { offset: number; length: number };

// ASSETS returns full bodies, even for Range requests. Slice its stream without
// buffering an entire film, and stop reading as soon as the range is complete.
export function sliceByteStream(body: ReadableStream<Uint8Array>, range: ByteRange): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  let skipped = 0;
  let remaining = range.length;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while (remaining > 0) {
          const { value, done } = await reader.read();
          if (done) throw new Error("Static media ended before the requested range");
          const start = Math.max(0, range.offset - skipped);
          skipped += value.byteLength;
          if (start >= value.byteLength) continue;
          const chunk = value.subarray(start, start + remaining);
          remaining -= chunk.byteLength;
          controller.enqueue(chunk);
          if (remaining === 0) {
            controller.close();
            await reader.cancel();
          }
          return;
        }
      } catch (error) {
        controller.error(error);
        await reader.cancel(error);
      }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}

export function parseByteRange(value: string | null, size: number): ByteRange | null | "invalid" {
  if (!value) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2]) || size <= 0) return "invalid";
  if (!match[1]) {
    const length = Number(match[2]);
    if (!Number.isSafeInteger(length) || length <= 0) return "invalid";
    return { offset: Math.max(0, size - length), length: Math.min(size, length) };
  }
  const start = Number(match[1]);
  const end = match[2] ? Number(match[2]) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) return "invalid";
  return { offset: start, length: Math.min(end, size - 1) - start + 1 };
}

export async function serveMedia(request: Request, asset: MediaAsset, readBody: (range: ByteRange | null) => Promise<BodyInit | null>): Promise<Response> {
  const etag = `"${asset.sha256}"`;
  const headers = new Headers({
    "Content-Type": asset.mimeType,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Content-Security-Policy": "frame-ancestors 'self'",
    "Accept-Ranges": "bytes",
    "ETag": etag,
    "Cache-Control": "public, max-age=3600",
    "Content-Disposition": `${new URL(request.url).searchParams.get("download") === "1" ? "attachment" : "inline"}; filename="${asset.filename}"`,
  });
  if (request.headers.get("if-none-match")?.split(",").map((tag) => tag.trim()).some((tag) => tag === etag || tag === "*")) {
    return new Response(null, { status: 304, headers });
  }
  // RFC 9110: Range is evaluated only for GET, and ignored if If-Range changed.
  const ifRange = request.headers.get("if-range");
  const mayUseRange = !ifRange || ifRange === etag;
  const range = parseByteRange(request.method === "GET" && mayUseRange ? request.headers.get("range") : null, asset.bytes);
  if (range === "invalid") {
    headers.set("Content-Range", `bytes */${asset.bytes}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Length", String(range?.length ?? asset.bytes));
  if (range) headers.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${asset.bytes}`);
  if (request.method === "HEAD") return new Response(null, { headers });
  const body = await readBody(range);
  if (!body) return new Response("Media not available", { status: 404 });
  return new Response(body, { status: range ? 206 : 200, headers });
}
