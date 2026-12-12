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

## Local Windows note

If `astro build` fails with "Cannot find native binding" and
`require('@astrojs/compiler-binding-win32-x64-msvc')` reports *"An Application
Control policy has blocked this file"*, Windows Smart App Control is blocking
the unsigned native compiler. Workaround (local only; CI is unaffected):

```sh
npm i --no-save --force @astrojs/compiler-binding-wasm32-wasi@0.6.0
```

Re-run it after any `npm install` or `npm ci`.

## Migration (Section 7)

Once the site is live, these external references need their URLs updated:
the portfolio link in the LinkedIn contact block, and the URL on the CV.
The old `ChadMaddela/Portfolio` pages become redirect stubs (Phase 8).
