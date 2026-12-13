# NOTES

## Open questions. Phase 2 is blocked on these, so I stopped here.

1. **Visual direction.** Runbook Step 3 says to propose three directions and
   "do not pick for me". Picking one myself would change the plan, so that's
   your call.
2. **Hub copy doesn't exist yet.** The positioning line, the five domain
   one-liners and the visitor-intent labels are all `todo()`. Section 1 only
   describes the idea. If you build the hub without them it gets a name, five
   labels and nothing else. Please supply the wording, or say "build it sparse".
3. **RCMED featured card vs. the disclosure gate.** `clearance` is `pending`,
   so by the rule the hub's featured RCMED card renders nothing. Does the gate
   cover the problem/approach text you wrote in Section 3, or only media, links
   and specifics? Either answer works. I just need to know which.

## Handoff (2026-12-12)

**Done:** Phase 1 (Foundations). `npm run verify` passes. Gate checks are in the
log below. Committed on branch `phase-1-foundations`; not pushed, not merged.

**Broke / caveats:**
- On this PC Windows Application Control blocks Astro's native compiler
  (`.node`). The local workaround is the WASM binding (see README, "Local
  Windows note"). Every `npm install` removes it, so re-add it. When a
  validation error kills the build under WASI, Node crashes on exit with a
  libuv assertion (exit 127 instead of 1). It still fails, just noisily.
  CI (Linux, native) is unaffected.
- `/favicon.ico` 404s and logs one console error. A favicon is a design asset,
  so it's left for Phase 2.
- `npm audit`: 4 moderate (css-what via svgo inside Astro). Nothing at
  high, so the CI gate passes.

**Start here:** answer the three questions above, then go to runbook Step 3.
`npm run todos` lists the 72 content TODOs and 3 disclosure gates.

## Phase 3: /security (2026-12-13)

Built from the content layer only. The page shows the Accenture security role's
bullets verbatim, an index of terms taken from those bullets, the resolved
security credentials, and the cleared projects tagged security (this portfolio).

- **The index (`facets` on experience) can't add content.** The schema rejects
  any term that isn't in the bullet it cites (case aside). The labels
  (Scope, Methods, Tools, Scripting) are structural.
- **CEH isn't shown at all while `unresolved`.** Without a type label, the title
  "Certified Ethical Hacker v13 (CEH v13)" would still claim the full
  certification. To publish it, resolve `credentialType` and drop `unresolved`.
- **No credential type or issuer is rendered yet.** All three are todo.
- **Drafts are stored as todo notes.** The domain description,
  `method` and `confidentiality` on the role hold the proposed wording and
  render nothing until approved (`npm run todos`).
- **No Security link in the header.** The header deliberately leaves domains
  to the hub index, and a link for one domain would rank it above the other
  four. The hub's Cybersecurity entry already links to `/security/`.
- `tests/security-page.test.ts` checks the built page: the bullets are
  verbatim, no todo note is rendered, CEH is absent while unresolved, and there
  is no type label without data and no images.

## Phase 4: /engineering, /teaching, /research, /development (2026-12-13)

Built on the /security components; the routes differ in order and rhythm,
not in type. `RoleEntry` takes a `rhythm` (sheet: security; compact:
engineering, development; prose: teaching) and, on /engineering, the role's
developments with their shared scope. `ProjectList` takes per-route
labelled `details`.

- **Project titles were not links until Phase 5**, when `/projects/[slug]`
  arrived. They now link to the case study everywhere (see Phase 5).
- **Content order is restored.** `getCollection` sorts by id, so lists came
  out alphabetical (courses, CEH courses). The accessors now sort by the
  content files' order. This changed /security's credential order too.
- **`profile.authorName`** ("Charles Darwin Maddela", as EDAS lists him) is
  bolded in /research author lists; a guard requires it once per list.
- **The RCMED Technical Assistant II role is still hidden** (no dates). It is
  tagged research, development and engineering, so a date unlocks it on all
  three. /research has no Experience section until then.
- **Domain descriptions are drafts** stored as `todo('DRAFT …')`.
- `tests/domain-pages.test.ts` replaces `security-page.test.ts`: shared guards
  on all five routes, then per-route checks.

## Phase 5: /projects and case studies (2026-12-13)

Filter views are pre-rendered pages and the pills are plain links, so the
filter works with JS off and every view has its own URL.

- **URLs.** `/projects/` lists all 12 publishable projects (indexable).
  `/projects/<domain>/` lists one domain's (`noindex, follow`, canonical to
  itself). `/projects/<id>/` is the case study. `[slug].astro` is the only
  dynamic route and builds both kinds; the schema already stops a project id
  from equalling a domain slug. There is no `/projects/all/`.
- **`?domain=` is an alias only.** A hashed inline script on `/projects/`
  alone (`src/lib/project-alias.ts`, passed to BaseLayout as
  `preludeScript`) sends `?domain=security` to `/projects/security/` with
  `location.replace`, keeping the hash. `all`, unknown, empty or repeated
  values stay on All; with JS off the All list shows. The site never emits
  `?domain=` links.
- **Ordering.** All is content order (RCMED first). A domain view is the
  same list as that domain's route: featured first, then content order.
  Only `domains` is read, so RCMED's withheld security tag never files it
  under Security.
- **Teaching has no projects.** Its view and pill exist with count 0, and
  the page says "No projects tagged Teaching yet." with a link to /teaching.
- **Case study accent.** A single-domain project takes that domain's accent;
  a multi-domain one (RCMED, Flashcard System, the portfolio) stays neutral,
  and its accent bar shows every tag at equal width. Picking a "primary"
  domain would rank one above the others, and the content has no field
  that says which is primary.
- **Related experience** on a case study uses the same rule as the domain
  routes (`isShownRole`): a role hidden there is hidden here.
- **Titles link everywhere.** `ProjectList` titles and the developments
  listed under a role on /engineering link to the case study.
- **check-dist now fails on dead internal links and on gated link URLs.**
  The header's About and Contact point to Phase 6 pages, so they are listed
  in `PLANNED_PAGES` (reported, not failed); the check fails once either
  page exists, so the list cannot go stale.
- `tests/projects-page.test.ts` checks the built pages with no script run.
  The shared page guards moved to `tests/dist-helpers.ts`.

## Decisions log (judgment calls not in the spec)

- **TypeScript 6.0.3, not 7.0.2.** `@astrojs/check` 0.9.12 peers on `^5 || ^6`.
- **`light-dark()` instead of duplicated `@media` + `[data-theme]` blocks.** Each
  colour is declared once and can't drift between modes. Any subtree can be
  pinned (the specimen shows both modes at once). Browsers that lack it fall
  back to UA black-on-white, which is still readable.
- **Theme-init script is the first child of `<body>`, not in `<head>`.** Astro
  puts the CSP `<meta>` at the end of `<head>`, and a meta CSP only governs
  what follows it. Its hash comes from `initTheme.toString()` at render time
  via `Astro.csp.insertScriptHash`, so it can't drift. Verified in Chrome: the
  theme is set before `<header>` parses.
- **Fonts: plain `@font-face`, not Astro's fonts API.** This keeps all CSS
  external (no inline `<style>` to hash). The woff2 files were copied from
  fontsource 5.3.1 and the package removed. Newsreader "standard" has both
  opsz and wght axes.
- **Primitives are `--ramp-*` in plain `:root`, not `@theme`.** That way Tailwind
  generates no utilities for them, and components physically can't use them.
- **`--*: initial` turns undefined steps into no-ops.** Verified: `p-5`,
  `bg-red-500`, `text-lg` produce no CSS, so check-tokens needs no whitelist.
  The risk is a silent no-op class, not off-token output.
- **Two validation layers.** The inline loader checks collection-wide rules,
  then Astro checks each entry. Both were tested independently and each fails
  the build. The loader also expands `maybe()` union errors so authors see the
  allowed values.
- **sortAnchor.** It's `maybe(PartialDate)`, required when every date is a todo.
  A todo anchor means no sort key, which keeps the entry out of timelines
  until it's resolved (RCMED TA II has no derivable date). For SMDC, the
  anchors come from where the sources agree: PE `2022-09`, QA `2018`.
- **Ayala, SMDC and Metrotech are tagged `engineering`.** The spec gives no tag
  and the schema needs one. This is a classification, not copy. Please confirm.
- **PRC licence `issued: '2018'`** is the board-passed year (no issue date given).
- **PCO credential type is `training`**, taken from its own title. All other
  unstated types and issuers are todos. "Primerli — Media Industry
  Foundations" is kept verbatim because it's unclear whether Primerli is the issuer.
- **Research RCMED `role`** is "Technical Assistant II", from the experience entry.
- **Accenture security role has no `employmentType`.** Full-time isn't stated.
- **Added `designation` to experience** for verbatim "Trainee / Team Member".
- **Added `intents: maybe(...)` to profile** for the hub's intent row (todo).
- **No phone number in the repo (D2).** The strict profile schema rejects a
  `phone` field; adding one is a schema change, i.e. a deliberate decision.
- **Added `scripts/check-dist.mjs` to verify:** CSP present before any script,
  every inline script/style hashed, no unsafe-*, no `style=`, no
  `accenture.com` and no phone number in any text output. The number is
  matched by SHA-256 fingerprint only, so the check doesn't reveal it.
- **`npm run todos` also lists pending disclosure gates.** That's where
  Project ROSE's "whether it may be listed" lives.
- **CI actions pinned to commit SHAs** (checkout v7.0.1, setup-node v7.2.0).
- **Hub featured projects are a scroll-snap carousel (owner's phone review).**
  Baseline is CSS only (`snap-track` in global.css); `carousel.ts` adds
  previous/next and a "01–03 / 07" indicator for the cards wholly in view.
  No autoplay. Card widths are in container units so the track can end with
  a run-out: every resting position, including the last, starts on a card.
  `aria-roledescription="carousel"` is set by the script only; slides stay
  plain list items (the list already gives "n of 7").
- **Theme control is one icon button in the header.** Default stays system
  (nothing stored). A click pins the other mode and persists it; there is no
  way back to "system" short of clearing storage, by the owner's choice.
- **Credential titles are the links; series collapse on phones (owner's
  request).** "Verify" is gone: each title links to its badge page, with the
  full title ("CEH v13: Cryptography") as the accessible name. Below `md` a
  course series is a native `<details>` ("4 courses"), closed by default; from
  `md` the summary is hidden and the list shown via `::details-content`
  (`disclosure-until-md`), so desktop keeps the full A01–A10 list. Browsers
  without `::details-content` keep the disclosure at every width. No JS.
- **Footer follows the owner's previous site**: copyright (build year) left,
  square back-to-top right, contact links between them from `md`.
  `--spacing-touch` (44px) was added for icon-only controls.
