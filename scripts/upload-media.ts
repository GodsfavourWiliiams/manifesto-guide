import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { media } from "../src/lib/content/data";

const args = process.argv.slice(2);
const remote = args.includes("--remote");
const local = args.includes("--local");
if (remote && local) throw new Error("Select local or remote storage, not both");
if (args.some((arg) => !["--remote", "--local"].includes(arg))) throw new Error("Supported flags: --local or --remote. No flags performs a dry run.");
const root = resolve(".media-source");
for (const asset of media) {
  const path = resolve(root, asset.localPath);
  if (relative(root, path).startsWith("..")) throw new Error("Asset escapes staging directory");
  const bytes = await readFile(path);
  if (bytes.length !== asset.bytes || createHash("sha256").update(bytes).digest("hex") !== asset.sha256) throw new Error(`Changed media: ${asset.id}`);
}
console.log(`Verified ${media.length} local files against their recorded SHA-256 hashes.`);
if (!remote && !local) {
  console.log("Dry run only. Use --local to seed Wrangler's local R2, or --remote after configuring and authorizing the Cloudflare bucket.");
} else {
  const config = JSON.parse(await readFile("wrangler.jsonc", "utf8"));
  const bucket = config.r2_buckets.find((binding: { binding: string }) => binding.binding === "MEDIA")?.bucket_name;
  if (!bucket || !/^[a-z0-9][a-z0-9-]+$/.test(bucket)) throw new Error("Invalid MEDIA bucket configuration");
  for (const asset of media) {
    const result = spawnSync("node", ["node_modules/wrangler/bin/wrangler.js", "r2", "object", "put", `${bucket}/${asset.r2Key}`, "--file", resolve(root, asset.localPath), "--content-type", asset.mimeType, remote ? "--remote" : "--local"], { stdio: "inherit" });
    if (result.status !== 0) throw new Error(`Upload failed: ${asset.id}`);
  }
  console.log("Uploads complete. Media remains unpublished until its manifest and editorial review are explicitly approved.");
}
