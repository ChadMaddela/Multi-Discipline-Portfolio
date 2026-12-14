# Security headers

Spec Section 6 asks for a strict Content Security Policy, HSTS,
`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and a
restrictive `frame-ancestors`, with a target of A on securityheaders.com.

GitHub Pages serves static files and can't be told to send response headers.
This file records what the site gets anyway, what it covers from inside the
page, what stays missing, and the Cloudflare setup that closes the gap if the
site moves to its own domain.

## What GitHub Pages sends

Checked on `chadmaddela.github.io` (2026-12-13):

| Header | Sent | Value |
|---|---|---|
| `Strict-Transport-Security` | Yes | `max-age=31556952` (one year), HTTPS enforced |
| `Content-Security-Policy` | No | |
| `X-Content-Type-Options` | No | |
| `Referrer-Policy` | No | |
| `Permissions-Policy` | No | |
| `X-Frame-Options` | No | |

Pages also sends `Access-Control-Allow-Origin: *`. For a public static site
with no credentials or private data that is harmless.

## What the page covers itself

Every page carries two `<meta>` tags that browsers apply like the header:

- **Content-Security-Policy**, generated per page at build time
  (`astro.config.mjs`, `security.csp`):
  - `default-src 'none'`: everything not listed below is blocked, including
    plugins, frames, workers and every network request.
  - `script-src 'self'` plus a SHA-256 hash for each inline script; no
    `unsafe-inline`, no `unsafe-eval`.
  - `style-src 'self'`: all CSS is external; no inline styles anywhere
    (`scripts/check-dist.mjs` fails on a `style=""` attribute).
  - `img-src`, `font-src`, `manifest-src`: `'self'` only. Fonts are
    self-hosted.
  - `base-uri 'self'`; `form-action 'self'`.
  - `/contact` alone adds the contact relay's Google hosts to `form-action`
    and `connect-src` (D11). No other page can make a request.
- **Referrer-Policy**: `<meta name="referrer"
  content="strict-origin-when-cross-origin">`. This matches the header value.

`scripts/check-dist.mjs` checks every built page: the CSP meta is present and
comes before any script, has no `unsafe-*`, and hashes every inline script.

## What stays missing on GitHub Pages

A meta tag can't do these:

| Protection | Why not | Risk here |
|---|---|---|
| `frame-ancestors` (clickjacking) | Ignored in a meta CSP; `X-Frame-Options` is header-only | Low. The only action on the site is the contact form, which sends a message the sender wrote; no logged-in state to abuse. |
| `X-Content-Type-Options: nosniff` | Header-only | Low. Pages sets correct `Content-Type`s, and there are no user uploads. |
| `Permissions-Policy` | Header-only | Low. The site uses no camera, microphone, location or payment APIs, and the CSP blocks third-party scripts that could. |
| `Cross-Origin-Opener-Policy` | Header-only | Low. No cross-origin windows are opened with access to the page. |
| CSP violation reporting | `report-to` is header-only | No reports. Nothing is collected. |

securityheaders.com reads response headers only, so on GitHub Pages it sees
HSTS and nothing else. The site can't reach A there; this is the gap the
acceptance criteria allow to be documented (spec Section 10).

## Full coverage: Cloudflare in front of GitHub Pages

This needs a custom domain (Cloudflare can't proxy `github.io`).

1. Register a domain and add it to Cloudflare (Free plan is enough).
2. GitHub: repo **Settings → Pages → Custom domain**: enter the domain, then
   tick **Enforce HTTPS** once the certificate is issued.
3. Cloudflare DNS: `CNAME` `@` (or `www`) → `chadmaddela.github.io`,
   **Proxied** (orange cloud).
4. Cloudflare **SSL/TLS**: mode **Full (strict)**; **Always Use HTTPS** on;
   **HSTS** on (max-age 2 years, include subdomains, preload once stable).
5. Cloudflare **Rules → Transform Rules → Modify Response Header**, one rule
   for all requests (`hostname eq "<domain>"`), **Set static**:

```text
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: accelerometer=(), autoplay=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), screen-wake-lock=(), usb=(), xr-spatial-tracking=(), browsing-topics=()
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'
```

The header CSP adds only what a meta tag can't (`frame-ancestors`). The per-page
meta CSP stays as it is, with its script hashes. A browser enforces both
policies, so the header can't loosen the meta one, and the meta one doesn't
need to be copied into every rule.

6. Rebuild with the new host so canonical URLs, the CVs' portfolio link and
   `security.txt` agree: set `SITE_URL=https://<domain>` in the workflow, and
   update `Canonical:` in `public/.well-known/security.txt` and
   `SITE_CONTACT_URL` in `contact-relay/Code.gs`.
7. Check at <https://securityheaders.com>: every header it grades is then
   present.

## security.txt

`/.well-known/security.txt` (RFC 9116) gives the owner's address. Its
`Expires` must be renewed at least yearly: `check-dist` fails the build once it
has passed, and warns from a month before. The check runs on every build and
on a monthly scheduled CI run (`verify.yml`), so an expiring file fails CI,
and GitHub emails the owner, even when nothing is pushed. GitHub turns
scheduled workflows off after 60 days without repository activity; if that
email ever says so, re-enable the workflow in the Actions tab. `check-dist`
also checks `Canonical:` against `SITE_URL` and `BASE_PATH`, so a host change
that forgets this file fails the build.
