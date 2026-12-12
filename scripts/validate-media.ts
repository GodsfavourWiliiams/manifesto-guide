import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { media } from "../src/lib/content/data";

for (const asset of media) {
  const bytes = await readFile(resolve("public/media", asset.localPath));
  if (bytes.length !== asset.bytes || createHash("sha256").update(bytes).digest("hex") !== asset.sha256) throw new Error(`Changed media: ${asset.id}`);
  if (bytes.length > 25 * 1024 * 1024) throw new Error(`${asset.id} exceeds the host's 25 MiB file limit. Import a smaller delivery copy.`);
}
console.log(`Validated ${media.length} public media files and their checksums.`);
