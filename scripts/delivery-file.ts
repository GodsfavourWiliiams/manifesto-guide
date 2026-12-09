import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

// Used only at import time. CI deploys ready files and never needs FFmpeg.
export async function copyDeliveryFile(source: string, destination: string) {
  await mkdir(dirname(destination), { recursive: true });
  if ((await stat(source)).size <= 24 * 1024 * 1024) {
    await copyFile(source, destination);
    return;
  }
  if (!source.endsWith(".mp4")) throw new Error(`Oversized static asset: ${source}`);
  const duration = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", source], { encoding: "utf8" }));
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("Invalid video duration");
  const rate = Math.floor((23 * 1024 * 1024 * 8 / duration - 96000) / 1000);
  if (rate < 200) throw new Error("Film is too long for an acceptable single-file static rendition");
  const temporary = await mkdtemp(join(tmpdir(), "manifesto-encode-"));
  try {
    const video = ["-hide_banner", "-loglevel", "error", "-y", "-i", source, "-map", "0:v:0", "-vf", "scale=-2:720", "-c:v", "libx264", "-preset", "fast", "-threads", "2", "-pix_fmt", "yuv420p", "-b:v", `${rate}k`, "-passlogfile", join(temporary, "pass")];
    execFileSync("ffmpeg", [...video, "-pass", "1", "-an", "-f", "null", "-"], { stdio: ["ignore", "ignore", "inherit"] });
    execFileSync("ffmpeg", [...video, "-pass", "2", "-map", "0:a:0", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", destination], { stdio: "inherit" });
    if ((await stat(destination)).size > 25 * 1024 * 1024) throw new Error(`Encoded file exceeds static limit: ${destination}`);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}
