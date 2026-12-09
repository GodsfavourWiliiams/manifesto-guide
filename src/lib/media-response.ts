import type { MediaAsset } from "./content/schema";

export type ByteRange = { offset: number; length: number };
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
