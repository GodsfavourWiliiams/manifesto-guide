import { NextRequest, NextResponse } from "next/server";
import { contentSecurityPolicy } from "@/lib/security";

export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = contentSecurityPolicy(nonce, process.env.NODE_ENV === "development");
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  // Never reuse an HTML response with a previous request's nonce.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!api|media|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
