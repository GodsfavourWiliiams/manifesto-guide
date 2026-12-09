import Link from "next/link";
export default function NotFound() {
  return <main id="main" className="mx-auto max-w-3xl space-y-6 px-6 py-16"><h1 className="text-3xl font-semibold">Page not found</h1><p>This topic or language is not supported.</p><Link href="/">Return to Manifesto Guide</Link></main>;
}
