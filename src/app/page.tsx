import Link from "next/link";
import { topics } from "@/lib/content/server";

export default function Home() {
  return <main id="main" className="mx-auto max-w-3xl space-y-8 px-6 py-16">
    <header className="space-y-4">
      <h1 className="text-3xl font-semibold">Manifesto Guide</h1>
      <p>Project foundation ready. The approved interface will be implemented after the supplied Stitch designs are reviewed.</p>
      <p>This is a temporary setup screen, not the website design.</p>
    </header>
    <nav aria-label="Manifesto topics" className="space-y-4">
      <h2 className="text-xl font-semibold">The nine topics</h2>
      <ul className="list-disc space-y-3 pl-6">{topics.map((topic) => <li key={topic.id}><Link href={`/topics/${topic.slug}`}>{topic.title}</Link></li>)}</ul>
    </nav>
    <p><Link href="/sources">Original manifesto and source review</Link></p>
    <footer className="border-t pt-6 text-sm">An independent guide. Supplied policy drafts are awaiting verification against the original manifesto.</footer>
  </main>;
}
