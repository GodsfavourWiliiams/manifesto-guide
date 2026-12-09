import Link from "next/link";
import { site } from "@/lib/site";
export const metadata = { title: "Original manifesto" };
export default function SourcesPage() {
  return (
    <main id="main" className="source-page [&.source-page]:max-w-210 [&.source-page]:py-18 [&.source-page]:flex [&.source-page]:flex-col [&.source-page]:items-start [&.source-page]:gap-6 [&.source-page_h1]:[font:600_48px/1.1_var(--font-display)] [&.source-page_p]:max-w-155 page-shell w-full max-w-320 mx-auto px-8 max-md:px-6">
      <Link className="text-link [&:hover]:underline [&:hover]:[text-underline-offset:3px] [color:inherit] text-[12px] font-medium inline-flex items-center gap-1" href="/">
        ← All topics
      </Link>
      <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">The source document</span>
      <h1>Read the original manifesto</h1>
      <p>
        This is an independent illustrated guide. Read the full document on
        Google Drive alongside the explanations being prepared here.
      </p>
      <a
        className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white pill-gold [&.pill-gold]:text-deep-ink [&.pill-gold]:bg-warm-gold [&.pill-gold]:border-transparent [&.pill-gold:hover:not(:disabled)]:text-deep-ink [&.pill-gold:hover:not(:disabled)]:bg-soft-sage"
        href={site.manifestoUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Open manifesto on Google Drive ↗
      </a>
      <p className="panel-note text-[13px] leading-[21px] text-[var(--muted)]">
        Illustrations are temporary previews. Policy summaries, figures and page
        references remain subject to source review.
      </p>
    </main>
  );
}
