import { test } from "node:test";
import assert from "node:assert/strict";
import { parseByteRange, serveMedia, sliceByteStream, type ByteRange } from "../src/lib/media-response";
import { media } from "../src/lib/content/data";
import { canDeliverMedia } from "../src/lib/content/media-delivery";

test("video seeking accepts bounded/open/suffix ranges and rejects malformed or unbounded input", () => {
  assert.deepEqual(parseByteRange("bytes=10-19", 100), { offset: 10, length: 10 });
  assert.deepEqual(parseByteRange("bytes=90-", 100), { offset: 90, length: 10 });
  assert.deepEqual(parseByteRange("bytes=-20", 100), { offset: 80, length: 20 });
  assert.deepEqual(parseByteRange("bytes=90-999", 100), { offset: 90, length: 10 });
  for (const value of ["bytes=100-", "bytes=20-10", "bytes=-0", "bytes=", "bytes=0-1,4-5", "bytes=999999999999999999999-"]) assert.equal(parseByteRange(value, 100), "invalid");
});

test("media streams partial bytes, supports downloads and does not read a body for HEAD", async () => {
  let reads = 0;
  const readBody = async (range: ByteRange | null) => { reads++; return new Uint8Array(range?.length ?? 100); };
  const asset = { ...media[0], bytes: 100 };
  const response = await serveMedia(new Request("https://example.com/media/test?download=1", { headers: { Range: "bytes=10-19" } }), asset, readBody);
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 10-19/100");
  assert.match(response.headers.get("content-disposition")!, /^attachment/);
  assert.equal((await response.arrayBuffer()).byteLength, 10);
  await serveMedia(new Request("https://example.com/media/test", { method: "HEAD" }), asset, readBody);
  assert.equal(reads, 1);
  const invalid = await serveMedia(new Request("https://example.com/media/test", { headers: { Range: "bytes=100-" } }), asset, readBody);
  assert.equal(invalid.status, 416);
  assert.equal(reads, 1);
});

test("static bundle excludes unpublished media and unapproved topics", () => {
  assert.equal(canDeliverMedia(media.find((asset) => asset.id === "design-home")!), true);
  const film = media.find((asset) => asset.kind === "video")!;
  assert.equal(canDeliverMedia(film), false);
  assert.equal(canDeliverMedia({ ...film, publication: "published" }), false);
});

test("conditional requests and If-Range keep media cache and seeking consistent", async () => {
  const asset = { ...media[0], bytes: 100 };
  let reads = 0;
  const body = async () => { reads++; return new Uint8Array(100); };
  const unchanged = await serveMedia(new Request("https://example.com/media/test", { headers: { "If-None-Match": `"${asset.sha256}"` } }), asset, body);
  assert.equal(unchanged.status, 304);
  assert.equal(reads, 0);
  const stale = await serveMedia(new Request("https://example.com/media/test", { headers: { Range: "bytes=10-19", "If-Range": '"old"' } }), asset, body);
  assert.equal(stale.status, 200);
  assert.equal((await stale.arrayBuffer()).byteLength, 100);
});

test("static range streaming crosses chunks and cancels the unused body", async () => {
  let cancelled = false;
  let position = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      controller.enqueue(Uint8Array.from([position++, position++, position++, position++]));
    },
    cancel() { cancelled = true; },
  });
  const result = await new Response(sliceByteStream(stream, { offset: 6, length: 5 })).arrayBuffer();
  assert.deepEqual([...new Uint8Array(result)], [6, 7, 8, 9, 10]);
  assert.equal(cancelled, true);
});

test("static range streaming rejects truncated files", async () => {
  const body = new Response(new Uint8Array(3)).body!;
  await assert.rejects(new Response(sliceByteStream(body, { offset: 2, length: 4 })).arrayBuffer(), /ended before/);
});
