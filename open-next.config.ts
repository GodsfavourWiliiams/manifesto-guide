import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pages are request-rendered for per-request CSP nonces. No database or ISR cache.
export default defineCloudflareConfig({});
