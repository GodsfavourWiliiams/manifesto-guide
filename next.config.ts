import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Media is packaged as static assets, never inside the Worker JavaScript.
  outputFileTracingExcludes: { "/*": ["./media/**/*", "./.media-source/**/*"] },
  images: {
    qualities: [35, 85],
    // Only this app's allowlisted media route; no arbitrary remote fetches.
    remotePatterns: [],
    localPatterns: [{ pathname: "/media/**", search: "" }],
    dangerouslyAllowSVG: false,
    maximumRedirects: 0,
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
      ],
    }];
  },
};
export default nextConfig;
