# Build Runbook — Portfolio

Companion to `PORTFOLIO_BUILD_SPEC.md`. That file is the *what*. This one is the
*how*: one session per phase, with the prompt to paste and what to check before
moving on.

Both files live at the repo root. Claude Code re-reads them, so you never paste
the spec itself.

---

## Step 0 — Before the first session

Run these once, outside Claude Code.

1. **Create the repo.** `chadmaddela/portfolio` on GitHub. Do not reuse the
   `Portfolio` repo — keep the old site live until the new one is ready, then
   switch. Public is fine and is itself a signal for the security section.
2. **Save both files** at the repo root: `PORTFOLIO_BUILD_SPEC.md` and this one.
3. **Check your tooling.** In Claude Code, run `/agents` and `/skills`. Compare
   against Step 0.1 below and note what's missing — the prompts reference agents
   by name and you'll want to know in advance which to drop.
4. **Settle the two open questions** in the spec that block later phases:
   - CEH v13 scope — full certification or the Malware Threats module. Phase 6
     needs this.
   - RCMED disclosure — what the project lead will clear for public display.
     Phase 5 needs this. If the answer is "nothing," that's a usable answer; the
     case study is built to work text-only.

### 0.1 Tooling check

From what you have installed, these are the ones that matter here:

| Name | Type | Used in |
|---|---|---|
| `Plan` | agent | Step 1 |
| `Explore` | agent | Any step, once the repo has grown |
| `general-purpose` | agent | Fallback for everything |
| `hzblj-skills:web-developer` | agent | Steps 2–7 |
| `hzblj-skills:deep-reasoner` | agent | Step 6 |
| `hzblj-skills:clean-code-reviewer` | agent | Step 9 |
| `bencium-impact-designer` | skill | Step 3 |
| `anthropic-skills:frontend-design` | skill | Step 3 |
| `typography:ui-typography` | skill | Auto-applies to all UI code |
| `hzblj-skills:tailwind` | skill | Steps 2–7 |
| `hzblj-skills:type-safety` | skill | Step 2 |
| `a11y-enforcer:a11y-check` | skill | Step 9 |
| `design-qe` | skill | Step 9 |
| `ui-design-review:ui-review` | skill | Step 4, Step 9 |
| `hzblj-skills:unslop` | skill | Step 8 |

**One caveat on the `hzblj-skills` plugin.** It is built for a Next.js
Turborepo, and this is a single-package Astro site. Its `project`,
`monorepo-architect`, `audit-imports`, and `nextjs-routing` pieces do not apply
— ignore them. Its `tailwind`, `type-safety`, `clean-code`, `meaningful-names`,
`functions`, and `ui-*` polish skills are framework-agnostic and do apply. The
`web-developer` agent is React/Next-flavored but works fine in Astro; tell it
the stack explicitly in each prompt, as the prompts below do.

If an agent is missing, substitute `general-purpose` and name the relevant
skill in the prompt instead. Nothing here depends on a specific agent existing.

---

## Step 1 — Plan

**Agent:** `Plan` · **Expect:** a file-level plan, no code

```
Read PORTFOLIO_BUILD_SPEC.md in full.

Using the Plan agent, produce a file-level implementation plan for Phases 1
and 2 only (foundations and hub). I want:

- the directory structure you'd create
- the Zod schema shape for each content collection in Section 3
- which design tokens need to exist before any component is written
- the order you'd build in, and what depends on what
- anything in the spec that is ambiguous or that you'd push back on

Do not write any code yet. Show me the plan.
```

**Before moving on:** read the plan properly. If it contradicts the spec, the
spec is probably right but not always — I wrote it without seeing your repo.
Resolve disagreements now, not in Step 5.

---

## Step 2 — Foundations

**Agent:** `hzblj-skills:web-developer` · **Skills:** `type-safety`, `tailwind`

```
Build Phase 1 from PORTFOLIO_BUILD_SPEC.md.

Stack: Astro + TypeScript + Tailwind, static output, single package — not a
monorepo, not Next.js. Apply the type-safety and tailwind skills; ignore the
monorepo and nextjs-routing skills, they don't apply here.

Scope:
- Astro project scaffolded, Tailwind configured with design tokens from
  Section 4 (type scale, spacing, the neutral base and five domain accents)
- Light/dark via prefers-color-scheme plus a persisted toggle
- Base layout, nav, footer
- All seven content collections in src/content/ with Zod schemas
- Every piece of seed data from Section 3 loaded and validating, including the
  TODO markers — those must survive as data, not be silently dropped

Stop after this. One bare index page that proves the token system is enough.
Do not build the hub or any domain route.
```

**Before moving on:** run `npm run build`. Then deliberately break one content
entry — delete a required field — and confirm the build fails. If it doesn't,
the schemas aren't doing their job and everything downstream is unguarded.

---

## Step 3 — Visual language

Two prompts, same session. Direction first, then implementation.

**Skill:** `bencium-impact-designer` or `anthropic-skills:frontend-design`

```
Invoke the bencium-impact-designer skill.

Read Section 4 of PORTFOLIO_BUILD_SPEC.md. Propose three distinct visual
directions for the hub page, as static HTML made from type, colour and space
only — no images, no icons, no components.

Context: five professional domains, one person, audiences who don't overlap.
Editorial and typographic. The constraint that matters most is that each
direction must still let five domains read as equal in weight.

Show me all three. Do not pick for me.
```

Pick one, then:

**Agent:** `hzblj-skills:web-developer`

```
Build Phase 2 — the hub at / — using direction [N].

Content comes from src/content/ only. Positioning line, five domain cards,
the visitor-intent row, and one featured RCMED card.

This page sets the visual language for the whole site, so take the token
system seriously: anything you hardcode here, I'll be fighting in Step 5.
```

**Before moving on:** look at it on your phone, not just a narrow browser
window. If one domain visually outranks the others, say so and iterate here.
Five more routes get built on this.

---

## Step 4 — Security route

**Agent:** `hzblj-skills:web-developer`

```
Build Phase 3 — /security — from PORTFOLIO_BUILD_SPEC.md.

Content: the Accenture Security Managed Services Associate role, the three
security credentials, and the security-tagged skills.

The hard constraint: almost none of the underlying work can be shown. No
client names, no screenshots, no sample APKs, no findings. The page has to
establish credibility from described capability and methodology alone. Lean
on specificity of technique — Android reverse engineering, deobfuscation,
malicious SDK classification, the actual toolchain — rather than vague claims.

Terse and technical in tone. This route should read differently from the hub.
```

Then, same session:

```
Invoke the ui-design-review:ui-review skill on /security.
```

**Before moving on:** ask yourself whether a security lead reading this page
would believe you do the work. If not, the problem is the copy, and it's
cheaper to fix now than across five routes.

---

## Step 5 — Remaining four routes

**Agent:** `hzblj-skills:web-developer`, four in parallel

```
Build Phase 4 from PORTFOLIO_BUILD_SPEC.md: /engineering, /teaching,
/research, and /development.

Dispatch four web-developer subagents in parallel, one per route. Each reads
the spec and the existing /security route for the established patterns.

Each route gets its own accent and its own density per Section 4 — engineering
formal, teaching approachable, research methodical, development practical.
Same type families throughout. No new components unless a route genuinely
needs one; prefer extending what /security established.

Report back with what each agent built and any pattern divergence I should
resolve.
```

**Before moving on:** click through all five routes in one sitting. They should
feel like one site. Divergence is normal after a parallel fan-out — fix it now.

---

## Step 6 — Projects

The filter interaction is the one genuinely tricky piece. Reason first.

**Agent:** `hzblj-skills:deep-reasoner`

```
Use the deep-reasoner agent.

Design the filter mechanism for /projects per Section 2 of
PORTFOLIO_BUILD_SPEC.md. Requirements that conflict:

- filter pills across six states (All + five domains)
- URL state, so ?domain=security is linkable and shareable
- must work with JavaScript disabled
- projects carry multiple domain tags; RCMED carries four
- Astro static output, no server
- the site has a strict CSP with no unsafe-inline

Work out the approach before any code. I specifically want to know how the
no-JS path works given static output, and whether that forces pre-rendered
filtered pages.
```

Then:

**Agent:** `hzblj-skills:web-developer`

```
Implement Phase 5 using that approach: /projects and /projects/[slug].

RCMED is the reference case study. Build it so media: [] and links: [] both
degrade gracefully — text-only has to read well, because that may be the
published state. Honour the clearanceStatus field: render nothing not marked
cleared.
```

**Before moving on:** disable JavaScript and use the filters. Then re-enable and
confirm a filtered URL loads in that state from cold.

---

## Step 7 — About, contact, CV

**Agent:** `hzblj-skills:web-developer`

```
Build Phase 6: /about, /contact, and the CV download.

/about — full timeline from the experience collection, credentials grouped by
domain, never one flat list.

/contact — intent routing per Section 2. No third-party form service; see
Section 6. A mailto: with pre-filled subject per intent is acceptable and
preferred over anything that injects script.

CV — served as a static PDF, not an image. The old site linked a PNG.
```

---

## Step 8 — Copy pass

**Skill:** `hzblj-skills:unslop`

```
Invoke the unslop skill across every piece of copy on the site — all content
files, the README, and any UI microcopy.

Strip AI tells. The experience bullets in src/content/experience.ts are
already written in my voice and are approved; leave their substance alone and
only flag genuine problems. Everything you or a subagent wrote is fair game.
```

**Before moving on:** read the hub positioning line out loud. If it sounds like
a LinkedIn summary, it needs another pass.

---

## Step 9 — Hardening and audit

Four prompts, same session, in this order.

```
Build Phase 7 security hardening from Section 6 of PORTFOLIO_BUILD_SPEC.md.

CSP with no unsafe-inline or unsafe-eval — hash anything that must inline.
All headers listed. /.well-known/security.txt. Self-hosted fonts. npm audit
in CI failing on high.

GitHub Pages can't set arbitrary response headers. Document exactly what that
costs in SECURITY-HEADERS.md: what the meta-tag fallback covers, what it
doesn't, and the Cloudflare configuration that would give full coverage if I
move the domain.
```

```
Invoke the a11y-enforcer:a11y-check skill across every route. Fix what it
finds. WCAG 2.1 AA in both colour modes, keyboard-operable filters.
```

```
Invoke the design-qe skill. Check every route in a real browser against the
design tokens, at 360px, 768px, and 1440px, in both colour modes. Report
overflow, clipped text, and any rendered value that drifts from the tokens.
```

```
Use the clean-code-reviewer agent on the full diff. Read-only — report, don't
fix.
```

**Before moving on:** Lighthouse on at least three routes. Target is 100
Accessibility, 100 Best Practices. Check the network tab is free of
third-party requests.

---

## Step 10 — Deploy and migrate

```
Build Phase 8.

GitHub Actions workflow building to Pages. Redirects from the old
chadmaddela.github.io/Portfolio/ paths.

Write the README with the migration checklist from Section 7 — specifically
which external references still point at the old URL and need updating.
```

Then, by hand:

- Update the portfolio link in your LinkedIn contact block
- Update the URL on your CV, and swap the CV's PNG link for the PDF
- Archive the old `Portfolio` repo rather than deleting it
- Run `securityheaders.com` against the live URL

---

## If something goes sideways

- **An agent drifts from the spec.** Say `Re-read PORTFOLIO_BUILD_SPEC.md
  Section [N] and tell me where what you built diverges.` Cheaper than
  reviewing it yourself.
- **Placeholder content appears.** Stop immediately and remove it. Once fake
  projects are in the content files, you will ship one.
- **A route feels generic.** `ui-design-review:ui-review` on that route, then
  fix. Don't carry it forward hoping the next route makes up for it.
- **You've lost track of the repo.** `Explore` agent, read-only, cheap.
- **A step is too large for one session.** Split it at a natural seam — Step 5
  is four independent routes, Step 9 is four independent prompts.
