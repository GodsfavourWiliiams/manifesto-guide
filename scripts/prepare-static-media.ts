import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { media } from "../src/lib/content/data";
import { canDeliverMedia, MAX_STATIC_MEDIA_BYTES, staticMediaPath } from "../src/lib/content/media-delivery";

const bundle = process.argv.includes("--bundle");
if (process.argv.slice(2).some((arg) => arg !== "--bundle")) throw new Error("Supported flag: --bundle");
for (const asset of media) {
  const bytes = await readFile(resolve("media", asset.localPath));
  if (bytes.length !== asset.bytes || createHash("sha256").update(bytes).digest("hex") !== asset.sha256) throw new Error(`Changed media: ${asset.id}`);
  if (bytes.length > MAX_STATIC_MEDIA_BYTES) throw new Error(`${asset.id} exceeds Cloudflare's 25 MiB static asset limit. Import a smaller delivery copy.`);
}
console.log(`Validated ${media.length} repository media files; every file fits the static asset limit.`);
if (bundle) {
  const output = resolve(".open-next/assets");
  await stat(resolve(".open-next/worker.js"));
  // Only this generated media directory is replaced; OpenNext's assets stay intact.
  await rm(resolve(output, "media-content"), { recursive: true, force: true });
  const published = media.filter(canDeliverMedia);
  for (const asset of published) {
    const destination = resolve(output, `.${staticMediaPath(asset)}`);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(resolve("media", asset.localPath), destination);
  }
  console.log(`Bundled ${published.length} publishable media files. Unpublished files were excluded.`);
}
