# Multi-Discipline-Portfolio

Source for Chad Maddela's portfolio: Astro (static) + TypeScript + Tailwind v4.
Deploys to `https://chadmaddela.github.io/` (spec Section 11, D1).

What to build is in `PORTFOLIO_BUILD_SPEC.md`, and the order to build it in is in `BUILD_RUNBOOK.md`.
`NOTES.md` has the build log and the open questions.

## Commands

Node 24 (`.nvmrc`).

| Command                  | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `npm run dev`            | Dev server (CSP is not applied in dev; use build + preview to test it) |
| `npm run build`          | Static build to `dist/`                                                |
| `npm run preview`        | Serve `dist/`                                                          |
| `npm run check`          | `astro check`: TypeScript + Astro diagnostics                         |
| `npm test`               | Schema, content-guard and lib tests (`node --test`)                   |
| `npm run lint:tokens`    | Fails on token bypasses (see below)                                   |
| `npm run check:contrast` | WCAG AA contrast for every token pair, both modes                     |
| `npm run check:dist`     | Post-build: CSP present and hashed; no work email or phone in `dist/` |
| `npm run todos`          | Lists every TODO sentinel and pending disclosure gate, with file:line |
| `npm run verify`         | check, then build, check:dist, test, lint:tokens, check:contrast. CI runs this |

`SITE_URL` and `BASE_PATH` env vars override the host and base path. Every
internal link goes through `href()` in `src/lib/url.ts`.

## Content rule: no invented content

All copy lives in `src/content/*.ts` and comes from spec Section 3 verbatim.
When a value is unknown, store a sentinel instead of guessing:

```ts
outcome: todo('deployment status, scale, measurable result'),
```

- Fields that can be unknown are declared `maybe(...)` in `src/schemas/`.
  They are still **required**. If you delete one, the build fails, so it has
  to be filled in or written as `todo('why')`.
- Components render nothing for a sentinel (`<Maybe value={…}>`). There is
  never placeholder text.
- Anything with `clearance` / `listable` stays hidden until its status is
  `cleared` (the disclosure gate).
- `npm run todos` is the to-do list.

The schemas validate twice during `astro build`. Collection-wide rules
(unique ids, five domains, at most one featured project) run in the inline
loader, and Astro then checks each entry against its schema. A bad entry
fails the build.

## Token rule: no values outside the tokens

Design tokens live in `src/styles/tokens.css` (`@theme`) and
`src/styles/themes.css`. `--*: initial` removes Tailwind's defaults, so only
the named tokens exist. `npm run lint:tokens` rejects:

- arbitrary values or variants (`p-[13px]`, `bg-(--x)`, `[&>a]:…`)
- `style=` attributes, which the CSP also forbids
- raw colours (`#hex`, `rgb()`, `oklch()`…) outside `src/styles/`
- `!important`, `dark:` variants, and border widths other than 1/2/4px

Colours are semantic (`bg-bg`, `text-fg`, `text-fg-muted`, `border-rule`,
`text-accent-text`…). Each one is declared once as `light-dark()`. Put
`data-domain="security"` on an element to switch that subtree's accent, and
`data-theme="dark"` to pin a subtree to one mode.

## Images (D12)

Images live in `src/assets/media/` and are named by the content layer:
`media` on a project (`src`, `alt`, optional `caption`, `credit`,
`layout: 'narrow'`, and its own `clearance`), and `portrait` on the profile.
Astro processes them at build time; nothing is served from `public/`.

Strip a photo's metadata **before** committing it: the repo is public, and
git history keeps GPS and camera data for good. The content guard fails on
EXIF/XMP/IPTC in a source file, and on a file in the folder that no content
names. check-dist does the same for every image in `dist/`. A photo that is
not the owner's own needs `credit` (author, licence, source link).

## Local Windows note

If `astro build` fails with "Cannot find native binding" and
`require('@astrojs/compiler-binding-win32-x64-msvc')` reports *"An Application
Control policy has blocked this file"*, Windows Smart App Control is blocking
the unsigned native compiler. Workaround (local only; CI is unaffected):

```sh
npm i --no-save --force @astrojs/compiler-binding-wasm32-wasi@0.6.0
```

Re-run it after any `npm install` or `npm ci`.

## Deploy

Every push to `main` runs `.github/workflows/verify.yml`. If every check
passes, its last step (`scripts/deploy.sh`) force-pushes `dist/` as a single
commit to
[`ChadMaddela/ChadMaddela.github.io`](https://github.com/ChadMaddela/ChadMaddela.github.io),
which GitHub Pages serves at `https://chadmaddela.github.io/` (spec Section 11, D1).
Never edit that repo: the next deploy overwrites it.

- **Credential:** `PAGES_DEPLOY_KEY`, a repository secret in this repo. It is
  the private half of a deploy key on the user-site repo, with write access to
  that repo and nothing else. To rotate it, make a new key pair, replace the
  deploy key there and the secret here, and delete the local copy.
- **CV phone number:** `CV_PHONE`, a repository secret (D2). The deploy builds
  the CVs with it; nothing else gets it.
- **Re-deploy without a push:** Actions → verify → Run workflow, on `main`.
- **Monthly run:** a scheduled run on the 1st repeats the checks but does not
  deploy. It fails if `security.txt` has expired or an npm advisory rated high
  appears.

## Migration checklist (Section 7)

The old site, `https://chadmaddela.github.io/Portfolio/`, is the
`ChadMaddela/Portfolio` repo. It is a single page, so one redirect covers
it: `index.html` becomes a meta-refresh stub to the new root, on that repo's
branch `redirect-to-new-site` (commit `39ba3e4`).

In order, once the new site is live:

1. [x] **Confirm the new site.** `https://chadmaddela.github.io/` serves the
   hub, and `/cv/` has the PDFs. Live 2026-12-14 (deploy of `973d1bc`).
2. [x] **Redirect the old site.** Merge `redirect-to-new-site` (now at
   `6862807`) into
   `Portfolio`'s `main` and push. Its `sync-to-gitlab` workflow mirrors the
   stub to GitLab as well. Then check that `/Portfolio/` lands on the new
   root. Done 2026-12-14: `/Portfolio/` redirects, the old CV image 404s.
3. [ ] **LinkedIn contact block.** The portfolio link points at
   `chadmaddela.github.io/Portfolio/`. Change it to
   `https://chadmaddela.github.io/`.
4. [ ] **CV.** Any CV already sent out keeps the old URL, which the redirect
   covers. In the CV source, change the URL to `https://chadmaddela.github.io/`,
   and replace the old link to `Portfolio/assetsimage/image/CV.png` with the
   PDF at `https://chadmaddela.github.io/cv/`.
5. [x] **The old CV image.** `assetsimage/image/CV.png` is deleted on the
   redirect branch (commit `6862807`), so the old PNG link will 404 once
   step 2 is pushed. Point anyone who needs a CV to `/cv/`.
6. [ ] **GitHub profile.** The profile "Website" field is empty: set it to
   `https://chadmaddela.github.io/`.
7. [x] **Archive `ChadMaddela/Portfolio`** (Settings → Archive) rather than
   deleting it. Archived repos keep serving Pages, so the redirect keeps
   working. Archived 2026-12-14; the redirect still serves.
8. [x] **Headers.** Run `https://securityheaders.com/?q=chadmaddela.github.io`.
   Expect a low grade on GitHub Pages; `SECURITY-HEADERS.md` explains why and
   how Cloudflare raises it to A. Checked 2026-12-14: the only response
   header is `Strict-Transport-Security`; the CSP and referrer policy arrive
   as `<meta>` tags, which the scanner does not count. (securityheaders.com
   refuses scripted requests: open the link in a browser for its letter.)

No other repo of the owner's links to the old URL (GitHub code search,
2026-12-14).
