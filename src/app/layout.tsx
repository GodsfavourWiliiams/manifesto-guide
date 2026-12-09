import type { Metadata } from "next";
import { connection } from "next/server";
import { site, siteUrl } from "@/lib/site";
import { AnimationProvider } from "@/components/animation-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  robots: { index: false, follow: false },
  openGraph: { title: site.name, description: site.description, type: "website", locale: "en_NG" },
  twitter: { card: "summary", title: site.name, description: site.description },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Required for per-request nonce injection; do not cache HTML across users.
  await connection();
  return <html lang="en" data-scroll-behavior="smooth"><body>
    <a className="skip-link fixed left-4 -top-22.5 [padding:12px_20px] text-deep-ink bg-warm-gold rounded-[8px] z-[100] [&:focus]:top-3" href="#main">Skip to content</a>
    <AnimationProvider>{children}</AnimationProvider>
  </body></html>;
}
