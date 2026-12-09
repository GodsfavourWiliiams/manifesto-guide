# Security

This is a foundation under development, not a security certification.

- Script CSP uses a fresh nonce per HTML response. HTML is not publicly cached. Development alone permits eval for Next.js tooling.
- Framing is denied for app pages. Allowlisted media permits same-origin framing for the future PDF viewer.
- Headers disable MIME sniffing and unused camera, microphone, location and payment permissions. Production responses include HSTS.
- Media identifiers and paths are schema-validated. Only publishable manifest records are bundled as static assets or served through the public media route. Draft files are omitted from the deployment bundle. Development reads only schema-validated manifest paths under `media/`; production uses the ASSETS binding. There are no user-supplied remote URLs or upload routes.
- Draft policy content and unavailable translations are withheld from website readers/search. Raw editorial drafts are intentionally in this public source repository; this is a publication workflow, not confidential storage.
- `.env*`, `.dev.vars*`, private key files, original media masters, generated output and local Worker state are excluded from Git. Public configuration examples contain no secrets.
- Production dependency versions and the lockfile are committed. The Terser override selects patched `5.51.3` because the OpenNext minifier dependency pins an older vulnerable release; review/remove the override when upstream updates its pin.
- ESLint 9 is pinned because Next.js's bundled import, accessibility and React lint plugins do not yet declare ESLint 10 support. npm reports ESLint 9 as unsupported; update the lint toolchain together when those plugins support the new major. This is development tooling, and the current audit reports no known vulnerabilities.
- No authentication, database, admin UI, analytics, third-party scripts or AI service is configured.

Run `npm audit` and the project's checks when upgrading dependencies. Do not use `npm audit fix --force` to downgrade the deployment adapter to an incompatible release. Report vulnerabilities privately through the repository owner's GitHub contact; never post credentials in issues.
