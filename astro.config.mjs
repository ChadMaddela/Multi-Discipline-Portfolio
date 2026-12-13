// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

/**
 * D1: host and base path are configuration, not code. CI (or a later host
 * change) sets SITE_URL / BASE_PATH; every internal link goes through
 * `href()` in src/lib/url.ts, which reads the resulting BASE_URL.
 */
const site = process.env['SITE_URL'] ?? 'https://chadmaddela.github.io';
const base = process.env['BASE_PATH'] ?? '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: {
    // Keep every stylesheet external so CSP never needs a style hash for
    // site CSS and the cache can share one file across pages.
    inlineStylesheets: 'never',
  },
  security: {
    // Emits a per-page <meta http-equiv="content-security-policy"> with
    // hashes for the scripts/styles Astro renders. No unsafe-inline/eval.
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        // No connect-src: default-src 'none' blocks every fetch. /contact adds
        // its own for the owner's contact relay (D11), the only page that
        // makes a request.
        "base-uri 'self'",
        "form-action 'self'",
        "manifest-src 'self'",
      ],
      styleDirective: {
        resources: ["'self'"],
      },
      scriptDirective: {
        resources: ["'self'"],
      },
    },
  },
  markdown: {
    // Shiki emits inline styles, which the CSP forbids. No Markdown yet.
    syntaxHighlight: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
