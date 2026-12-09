import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pages are request-rendered for per-request CSP nonces. No database or ISR cache.
const config = defineCloudflareConfig({});
// npm run build creates the Worker; the adapter invokes only the inner Next build.
// An explicit command prevents recursively invoking npm run build.
config.buildCommand = "npm run build:next";
export default config;
