import { test } from "node:test";
import assert from "node:assert/strict";
import { parseByteRange, serveMedia } from "../src/lib/media-response";
import { media } from "../src/lib/content/data";

test("video seeking accepts bounded/open/suffix ranges and rejects malformed or unbounded input", () => {
  assert.deepEqual(parseByteRange("bytes=10-19", 100), { offset: 10, length: 10 });
  assert.deepEqual(parseByteRange("bytes=90-", 100), { offset: 90, length: 10 });
  assert.deepEqual(parseByteRange("bytes=-20", 100), { offset: 80, length: 20 });
  assert.deepEqual(parseByteRange("bytes=90-999", 100), { offset: 90, length: 10 });
  for (const value of ["bytes=100-", "bytes=20-10", "bytes=-0", "bytes=", "bytes=0-1,4-5", "bytes=999999999999999999999-"]) assert.equal(parseByteRange(value, 100), "invalid");
});

test("R2 response streams partial bytes, supports downloads and does not read a body for HEAD", async () => {
  let reads = 0;
  const bucket = {
    head: async () => ({ size: 100, httpEtag: '"test"', uploaded: new Date("2026-01-01") }),
    get: async (_key: string, options?: { range: { length: number } }) => { reads++; return { body: new Uint8Array(options?.range.length ?? 100) }; },
  } as unknown as R2Bucket;
  const response = await serveMedia(new Request("https://example.com/media/test?download=1", { headers: { Range: "bytes=10-19" } }), media[0], bucket);
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 10-19/100");
  assert.match(response.headers.get("content-disposition")!, /^attachment/);
  assert.equal((await response.arrayBuffer()).byteLength, 10);
  await serveMedia(new Request("https://example.com/media/test", { method: "HEAD" }), media[0], bucket);
  assert.equal(reads, 1);
  const invalid = await serveMedia(new Request("https://example.com/media/test", { headers: { Range: "bytes=100-" } }), media[0], bucket);
  assert.equal(invalid.status, 416);
  assert.equal(reads, 1);
});
