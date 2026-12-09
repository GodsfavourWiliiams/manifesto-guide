import { test } from "node:test";
import assert from "node:assert/strict";
import { contentSecurityPolicy } from "../src/lib/security";

test("production scripts require a nonce and prohibit eval, framing, and plugin objects", () => {
  const csp = contentSecurityPolicy("abc123", false);
  const scripts = csp.split(";").find((part) => part.trim().startsWith("script-src"))!;
  assert.match(scripts, /nonce-abc123/);
  assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
  assert.throws(() => contentSecurityPolicy("x'; script-src *", false));
});
