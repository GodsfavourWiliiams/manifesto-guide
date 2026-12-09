import Link from "next/link";
import { site } from "@/lib/site";
export const metadata = { title: "Original manifesto" };
export default function SourcesPage() {
  return (
    <main id="main" className="source-page page-shell">
      <Link className="text-link" href="/">
        ← All topics
      </Link>
      <span className="eyebrow">The source document</span>
      <h1>Read the original manifesto</h1>
      <p>
        This is an independent illustrated guide. Read the full document on
        Google Drive alongside the explanations being prepared here.
      </p>
      <a
        className="pill pill-gold"
        href={site.manifestoUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Open manifesto on Google Drive ↗
      </a>
      <p className="panel-note">
        Illustrations are temporary previews. Policy summaries, figures and page
        references remain subject to source review.
      </p>
    </main>
  );
}
