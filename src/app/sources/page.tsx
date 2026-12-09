import Link from "next/link";
import { sources, getPublishedMedia } from "@/lib/content/server";

export const metadata = { title: "Original manifesto" };
export default function SourcesPage() {
  const source = sources.find((item) => item.id === "original-manifesto")!;
  const asset = source.assetId ? getPublishedMedia(source.assetId) : undefined;
  return <main id="main" className="mx-auto max-w-3xl space-y-6 px-6 py-16">
    <Link href="/">Manifesto Guide</Link>
    <h1 className="text-3xl font-semibold">Original manifesto</h1>
    {source.status === "reviewed" && asset ? <>
      <a href={`/media/${asset.id}?download=1`}>Download the original manifesto</a>
      <iframe title="Original manifesto PDF" src={`/media/${asset.id}`} className="h-[75vh] w-full border" />
    </> : <p role="status">The original manifesto PDF has not been supplied to this application. The production brief is an editorial draft and does not substitute for the source document.</p>}
  </main>;
}
