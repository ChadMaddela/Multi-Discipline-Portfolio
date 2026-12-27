# Portfolio Build Spec — Chad Maddela

Paste this whole file into Claude Code as your opening prompt, or save it at the
repo root and open with: `Read PORTFOLIO_BUILD_SPEC.md and build Phase 1.`

---

## 0. Role and standing instruction

You are building a personal portfolio web application for a multidisciplinary
professional. Work in phases (Section 8). Do not scaffold all five domain
sections at once — build the shell and one exemplar section, get it approved,
then fan out.

**Hard rule: do not invent content.** All copy, projects, dates, and credentials
come from `src/content/` (Section 3). Where a field is marked `TODO:` in the
content files, render nothing and leave the TODO in place. Never fill a gap with
plausible-sounding placeholder text. A missing project is better than a fake one.

---

## 1. The person

Chad Maddela — Licensed Civil Engineer (PRC), cybersecurity analyst, university
instructor, researcher, and full-stack developer. Based in the Philippines.

Five domains, each with a different audience:

| Domain | Who reads it | What convinces them |
|---|---|---|
| Civil engineering | Firms, project owners | License, built projects, standards compliance |
| Teaching | Dept heads, students | Courses taught, materials, field grounding |
| Research | Academic collaborators, grant panels | Publications, datasets, methodology |
| Cybersecurity | Security leads, recruiters | Write-ups, labs, certifications, reasoning |
| Web development | Clients, eng managers | Live apps, architecture, code |

Positioning line: he works on physical and digital infrastructure — the same
systems thinking applied to roads and to the software that monitors them. RCMED
(Section 3) is the proof, and it sits at the centre of all five.

---

## 2. Architecture

**Hub and doors, not one filterable page.**

```
/                     Hub. Positioning line, five equal-weight cards,
                      visitor-intent row, one featured crossover project.
/engineering          Case studies, PRC license, standards work
/teaching             Courses, materials, teaching approach
/research             Projects, publications, datasets, methodology
/security             Write-ups, labs, certifications
/development          Live projects, stack, services
/projects             Unified index — THIS is where filter pills live
/projects/[slug]      Individual case study
/about                Full bio, timeline, downloadable CV
/contact              Intent-routed contact form
```

Rules:

- Hub fits in roughly one viewport on desktop. No domain outranks another there.
- Each domain route owns a single accent colour drawn from one shared palette,
  and may vary density and tone. Engineering reads formal; teaching reads
  approachable; security reads terse and technical. One type system throughout —
  the accent and rhythm change, the fonts do not.
- Filter pills (`All / Engineering / Teaching / Research / Security / Dev`) exist
  **only** on `/projects`. They filter a real list, operate on URL state
  (`?domain=security`) so filtered views are linkable, and work without JS.
- A project may carry more than one domain tag. RCMED carries four. Surface
  multi-tag projects prominently — range is the selling point.

---

## 3. Content layer

Create `src/content/` as the single source of truth. Typed collections, one file
per entity. The UI reads these; no copy is hardcoded in components.

```
src/content/
  profile.ts        Name, positioning line, contact, social links
  domains.ts        Five domains: slug, label, accent, one-line description
  experience.ts     Roles, chronological, each tagged with domains[]
  projects.ts       Problem / approach / outcome / stack / domains[] / links
  credentials.ts    Licenses and certifications, each tagged with a domain
  teaching.ts       Courses, institution, term, materials
  research.ts       Research projects, role, outputs, status
```

### Seed data — use exactly this, verbatim

**profile**
- Name: Chad Maddela. Display as `Engr. Chad Maddela` where the engineering
  credential is the point; plain `Chad Maddela` elsewhere.
- Email: `charlesmaddela@gmail.com` — the personal address, not the Accenture
  work address, which must never appear on this site
- Phone: not stored in this repo and never rendered in HTML, `security.txt`, or
  metadata (see Section 11, D2).
- GitHub: `github.com/ChadMaddela`. GitLab is not linked on the site (owner,
  2026-12-13).
- LinkedIn: `linkedin.com/in/chadmaddela`
- Location: Philippines

**experience — two entries written in final form, use as-is**

`Part-Time Instructor — Physics Department, College of Science, TUP Manila`
Terms: Oct–Dec 2025; Jan–May 2026 (render as one entry with a combined range)
Domains: `[teaching]`
```
Delivered lectures and facilitated discussions in Engineering Physics and
Engineering Mechanics (Statics) in accordance with the approved syllabus and
course outcomes.

Prepared lesson plans, instructional materials, quizzes, examinations, and other
assessment tools.

Evaluated student performance and provided timely feedback to support learning
and academic development.

Maintained accurate records of attendance, grades, and academic requirements
while observing university policies and departmental guidelines.

Applied field experience from construction and infrastructure practice to ground
theoretical concepts in real engineering applications.
```

`Technical Assistant II — RCMED Project, TUP Manila`
Domains: `[research, development, engineering]`
```
Developed the Road Condition Monitoring and Evaluation Dashboard (RCMED) for the
Department of Public Works and Highways, a full-stack web application that maps
AI-detected road damage across the national road network to support maintenance
prioritization.

Built the frontend in React with ArcGIS mapping integration, georeferencing
damage records against the Philippine RBIA kilometer post system for accurate
field location.

Developed the backend using Django REST Framework with JWT authentication and a
PostgreSQL database, deployed on AWS, covering dashboard analytics, map
services, reporting, and administrative account management.

Coordinated and managed the dataset pipeline, including the precise labeling and
annotation of road condition data for model training, supporting detection of
potholes, cracks, alligator cracks, pumping, and depression with severity
classification.

Provided technical support to the project, ensuring milestones, development
sprints, and deliverables were met on schedule.

Contributed to the authoring of technical research papers, conference
manuscripts, and literature reviews detailing the project's AI-driven
infrastructure monitoring.
```

`Security Managed Services Associate — Accenture`
March 2026 – Present
Domains: `[security]`
```
Conduct static and dynamic security assessments of Android applications,
identifying vulnerabilities, hidden obfuscation methods, and unauthorized or
malicious third-party SDKs.

Reverse engineer Android APKs to investigate application logic, deobfuscate
protected code, and determine the behavior and intent of suspicious components.

Analyze potentially malicious applications for spyware behavior, hidden
functionality, and data exfiltration risk, documenting findings to support
threat identification and risk classification.

Support incident triage and containment by assessing the impact of identified
threats and escalating with root cause analysis.

Develop custom scripts in Python and Apps Script to automate repetitive analysis
workflows, reducing triage time and accelerating incident containment.

Apply SAST and DAST methodologies using JADX, Frida, and HTTP Toolkit to assess
mobile application risk against security best practices and compliance
requirements.
```

`Technology Analyst School (ATAS) — Accenture`
February 2026 – March 2026 · Trainee / Team Member
Domains: `[development]`
```
Served as Team Researcher on a cross-functional international Agile team
delivering the Star Homes project, aligning sprint objectives and resolving
technical constraints through to successful delivery.
```

`Reinvention Full Stack Bootcamp — Accenture`
September 2025 – January 2026 · Trainee
Domains: `[development]`
```
Engineered and maintained scalable full-stack microservices using Java, Spring
Boot, ReactJS, and MySQL to support robust backend functionality.

Built responsive, consistently styled user interfaces with Tailwind CSS across
client applications.
```

**experience — remaining entries**
- Ayala Land — ends Sept 2025. `TODO: title, start date, bullets`
- SMDC — Project Engineer. `TODO: confirm dates — CV says Sept 2022–Apr 2023,
  PDS says start 09/18/2022`
- SMDC — QA Engineer. `TODO: confirm dates — LinkedIn says Aug 2018–Aug 2022,
  PDS says from 06/16/2018`
- Metrotech Steel, 2017–2018. `TODO: title and bullets` — on LinkedIn only,
  absent from CV and PDS

**projects — one entry supplied, the rest TODO**

RCMED is the featured crossover project. Slug `rcmed`. Domains:
`[research, development, engineering, security]`.
- Problem: Road maintenance prioritization across the Philippine national road
  network relied on manual inspection.
- Approach: Camera-captured imagery processed by an AI detection model, mapped
  against the RBIA kilometer post system (origin: Luneta Park), surfaced through
  a dashboard with analytics, map, reporting, and admin account management.
- Outcome: `TODO: deployment status, scale, measurable result`
- Stack: React 18, Context API, React Router, ArcGIS JS SDK, Django REST
  Framework, JWT, PostgreSQL (Supabase), AWS, Python (AI/ML model)
- Links: `TODO: confirm what may be publicly linked`

> **Disclosure gate.** RCMED is DPWH government work. Before publishing project
> specifics, screenshots, data samples, or repository links, Chad must clear them
> with the project lead. Build the case study so that `media: []` and
> `links: []` degrade gracefully — text-only must still read well. Add a
> `clearanceStatus` field; render nothing not marked `cleared`.

Do not carry over the old site's bootcamp projects (BMI calculator, course
booking, e-commerce API) unless Chad explicitly asks. Three of those cards had
dead links and lorem ipsum.

**credentials — tag each to a domain, never render as one flat list**

Engineering
- Professional Civil Engineer, PRC. License `0161021`. Board passed 2018,
  rating 83.12, Manila. Valid until 2027-10-24.
- Pollution Control Officer Accreditation Training — Gaby Training Center,
  Dec 2023
- Performance Based Design, Aug 2023

Security
- Certified Ethical Hacker v13 (CEH v13) — 2026
- Malware Analysis Essentials — 2026
- OWASP Top 10 — 2026

> `TODO: confirm CEH scope.` LinkedIn lists "CEH v13: Malware Threats," a single
> module; the Accenture CV lists the full certification. These must agree before
> publishing — security readers check. Add a `credentialType` field
> (`license | certification | module | training`) and render the type, so the
> distinction is explicit either way.

Development
- Technology Analyst School (ATAS) — Accenture, 2026
- Reinvention Full Stack Java Bootcamp — Accenture, 2025
- Full Stack Web Developer — Zuitt, Feb–Jun 2024, 180 hours
- AWS: Managed Services; Fundamentals and Foundational Concepts; Serverless
  Deployment — Zuitt, Sept 2024, 20 hours each
- Laravel MVC Full Stack Web App — Zuitt, Aug 2024
- PHP for JS Developers — Zuitt, Aug 2024
- MySQL for MongoDB Developers — Zuitt, Aug 2024
- WordPress with Docker — Zuitt, Jul 2024

Professional
- Software Product Management: Foundational Concepts
- AI in the Telecommunications Industry
- Primerli — Media Industry Foundations
- Strategy and Analytics Games — LinkedIn Learning, Dec 2024, 16 hours
- Excel Excellence; Word for Work — Jobstreet, Jul 2024
- Dealing with Clients, Oct 2023
- 7 Habits of Highly Effective People, May 2023
- Effective Business Writing, May 2023
- Effective Virtual Presentation, Apr 2023
- Ensuring Excellence in Customer Experience, Mar 2023

**education**
- B.S. Civil Engineering — FEU Institute of Technology, 2017

**teaching**
- Engineering Physics — TUP Manila, Physics Dept, College of Science
- Engineering Mechanics (Statics) — same
- `TODO: lecture materials or student resources to publish`

**research**
- RCMED — see projects
- Project ROSE — role: RA4, Research Governance, Ethics & Risk Management, on
  the RPAG proposal application. `TODO: public description, status, whether it
  may be listed`
- `TODO: publications` — titles, venues, years, DOIs if available. The RCMED
  entry references authored papers and conference manuscripts; those citations
  belong here.

---

## 4. Design direction

Editorial and typographic, not a template. Specifics:

- **Type carries the design.** Two families at most. A real typographic scale —
  display sizes genuinely large, body text at a comfortable measure (65–75
  characters). Do not set everything at 16px with bold headings.
- **Generous whitespace, high contrast.** Light and dark mode, both deliberate.
  Respect `prefers-color-scheme` and offer a toggle that persists.
- **One palette, five accents.** Neutral base. Each domain gets one accent used
  sparingly — a rule, a label, a link. Not full-bleed coloured sections.
- **No gradient meshes, no glassmorphism, no floating blurred orbs, no generic
  hero illustration, no icon grid of logos.** If it looks like a Framer
  template, start over.
- **Motion is restrained and purposeful.** Transform and opacity only. Everything
  wrapped in `prefers-reduced-motion`. No scroll-jacking.
- **Mobile-first and genuinely responsive.** Two columns maximum on narrow
  viewports. Test at 360px.

Accessibility is a requirement, not a phase: semantic HTML, one `h1` per page,
visible focus states, keyboard-operable filters, WCAG 2.1 AA contrast in both
modes, labelled form controls, descriptive link text.

---

## 5. Technical stack

- **Astro** with TypeScript, static output. Chosen for near-zero client JS, a
  small attack surface, and a first-class content collections API — which is
  what Section 3 needs. Islands only where interactivity is real (theme toggle,
  project filters).
- **Tailwind** with design tokens defined in config. No arbitrary values.
- **Content Collections** with Zod schemas for everything in `src/content/`.
  Schema validation is what stops a half-filled entry reaching production.
- **Deploy: GitHub Pages**, same as the current site. Build in CI.
- No analytics, no third-party fonts loaded from Google, no embedded widgets, no
  tracking pixels. Self-host fonts. Every external dependency must be justified
  in a comment.

---

## 6. Security posture

This is a cybersecurity analyst's own site. It will be inspected. Treat the
site's security as part of the deliverable.

- Content Security Policy with no `unsafe-inline` and no `unsafe-eval`. If a
  style or script needs inlining, hash it.
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`
  denying what the site does not use, and a restrictive `frame-ancestors`.
- Document headers in `SECURITY-HEADERS.md` with the Pages/CDN configuration
  needed, since GitHub Pages cannot set arbitrary response headers — note where
  a proxy or alternative host is required and what the meta-tag fallback covers.
- Subresource Integrity on anything external that survives Section 5's audit.
- Zero npm dependencies in the client bundle beyond the framework. Run
  `npm audit` in CI and fail on high.
- Add `/.well-known/security.txt` with a contact address.
- Contact form: no third-party form service that injects scripts. Prefer a
  `mailto:` with pre-filled intent, or a self-hosted endpoint with rate
  limiting and no data retention. Never log submissions to a third party.
- Target: A on securityheaders.com, 100 on Lighthouse Best Practices.

---

## 7. Migration

The current site is `chadmaddela.github.io/Portfolio/`, linked from Chad's
LinkedIn contact block and his CV. It presents him solely as a full-stack web
developer, has three cards with dead links or lorem ipsum, and a 2024 copyright.

Plan for replacement, not a parallel site: keep the same origin if possible, or
add redirects from the old paths. Per Section 11, D1, the new site deploys to the
user-site repo `ChadMaddela.github.io` (base `/`), and the old `Portfolio` repo's
pages become meta-refresh redirect stubs pointing at the new root. Note in the README which external references
(LinkedIn contact block, CV PDF) need their URL updated once live.

---

## 8. Build phases

Stop after each phase and report. Do not run ahead.

1. **Foundations.** Repo, Astro + TS + Tailwind, design tokens, type scale,
   light/dark, base layout, nav, footer. Content collections with Zod schemas
   and the seed data from Section 3 loaded and validating. No pages yet beyond
   a bare index that proves the token system.
2. **Hub.** The `/` page in full: positioning line, five domain cards,
   visitor-intent row, featured RCMED card. This is the page that sets the
   visual language — get it right before building five more.
3. **One exemplar domain.** Build `/security` first. It is the domain entirely
   absent from the current site, it now has the most specific content of the
   five (mobile appsec and Android reverse engineering, not generic SOC work),
   and it is the hardest to present well — most of the underlying work cannot
   be shown. Solving it first means the remaining four are easier.
4. **Remaining domains.** `/engineering`, `/teaching`, `/research`,
   `/development`, each with its own density and accent.
5. **Projects index and case study.** `/projects` with URL-state filter pills
   and `/projects/[slug]`, built around RCMED as the reference case study.
6. **About, contact, CV.** Timeline, credentials grouped by domain, contact with
   intent routing.
7. **Hardening and audit.** CSP, headers, `security.txt`, dependency audit,
   accessibility pass, Lighthouse, 360px check, both colour modes.
8. **Deploy.** CI build to GitHub Pages, redirects, README with the migration
   checklist from Section 7.

---

## 9. Delegation

Use subagents so each piece runs in its own context rather than one long thread.
Check availability first with `/agents` — the plugin-provided ones below only
exist if those plugins are installed in your Claude Code setup. Where one is
missing, the fallback is `general-purpose` with the relevant skill invoked
directly.

| Phase | Agent | Why |
|---|---|---|
| Before Phase 1 | `Plan` | Turn this spec into a file-level implementation plan. Read-only, returns the plan and the critical files. |
| Phase 1 | `hzblj-skills:web-developer` | Scaffolding, token config, content collections and Zod schemas. |
| Phase 2 | `bencium-impact-designer` skill, then `hzblj-skills:web-developer` | Establish the visual language before implementing it. Invoke the skill for direction, the agent to build. |
| Phases 3–6 | `hzblj-skills:web-developer`, one agent per route, run in parallel | Routes are independent once the hub sets the language. Fan out. |
| Phase 5 | `hzblj-skills:deep-reasoner` | The filter + URL state + no-JS-fallback interaction is the one genuinely tricky piece. Worth reasoning through before implementing. |
| Phase 7 | `a11y-enforcer:a11y-check` skill, then `design-qe` skill | Accessibility fixes, then rendered-browser QA against the token system at each breakpoint. |
| Phase 7 | `hzblj-skills:clean-code-reviewer` | Read-only review of the whole diff before deploy. |
| Any phase | `Explore` | Locating existing patterns across the repo once it has grown. Read-only, cheap. |

Relevant skills to invoke directly regardless of agent availability:
`typography:ui-typography` (auto-applies on any UI code with visible text),
`anthropic-skills:frontend-design` (aesthetic direction),
`ui-design-review:ui-review` (a designer's critique of a finished route),
`hzblj-skills:unslop` (strip AI tells from all site copy and the README).

If `hzblj-skills:orchestrate` is available, it can run Phases 3–6 as a single
fan-out. Otherwise dispatch the parallel agents manually.

---

## 10. Acceptance criteria

- No invented content anywhere. Every `TODO:` from Section 3 either filled from
  a real source or still visibly a TODO.
- Each of the five domains reachable in one click from `/` and visually distinct
  from the others without changing type families.
- Filter pills exist only on `/projects`, operate on URL state, and the filtered
  list renders with JS disabled.
- RCMED renders correctly with `media: []` and `links: []`.
- CEH and OWASP entries labelled as modules.
- WCAG 2.1 AA in both colour modes. Keyboard-operable throughout.
- A on securityheaders.com (or documented why Pages prevents it, with the
  alternative host configuration written up).
- Zero client-side third-party requests in the network tab.
- Lighthouse: 100 Accessibility, 100 Best Practices.
- Legible and usable at 360px wide.

---

## 11. Decisions log

Decisions made after the Phase 1–2 planning pass. These override earlier
sections where they conflict.

**D1 — Base path and host (2026-12-12).** Deploy to the GitHub user-site repo
`ChadMaddela.github.io`, served at `https://chadmaddela.github.io/` with Astro
`base: '/'`. This repo (`ChadMaddela/Multi-Discipline-Portfolio`) remains the
source; CI publishes the built site to the user-site repo. `site` and `base` are
read from env, and every internal link goes through a base-aware `href()`
helper, so a later host change is configuration, not a rewrite. The old
`ChadMaddela/Portfolio` pages are replaced with meta-refresh redirect stubs to
the new root (same origin, so existing LinkedIn and CV links keep working).
A Cloudflare proxy for response headers is deferred to Phase 7 and only needed
for an A on securityheaders.com. Chad confirmed replacement, not a parallel
site (2026-12-13): the stub is ready on the local branch
`redirect-to-new-site` (commit `39ba3e4`) in the `Portfolio` repo, to be
pushed in Phase 8 only after the new site is live.

**D2 — Phone number (2026-12-12).** Not published. Contact on the site goes
through `mailto:` intents. A Phase 1 gate check searches `dist/` for the number
and must find zero hits. Amended 2026-12-13, before the first push to the
public repo: the number is not stored in the repo at all, nor in its history.
`check-dist` matches it by SHA-256 fingerprint, and the strict profile schema
rejects a `phone` field. Amended again 2026-12-13 (Phase 6): the owner chose to
publish the number on the CVs only (the `/cv/` pages, PDFs and DOCX files),
because Philippine recruiters still call mobile numbers. It is still never in
the repo or its history: the build reads it from the `CV_PHONE` environment
variable (a GitHub Actions secret on CI), and the CVs omit it when unset. It
stays forbidden everywhere outside `dist/cv/`, and `check-dist` still fails on
it there.

**D3 — Hub copy: build sparse (2026-12-12).** The positioning line, the five
domain one-liners and the visitor-intent labels stay `todo()`. The hub ships
with what the content layer already holds: name, five domain labels (and their
audiences), and links. The layout must read as finished at this density and
accept the copy later without redesign — no empty slots, no reserved space for
missing text.

**D4 — Visual direction A, "Index" (2026-12-12).** Newsreader + JetBrains Mono,
warm neutral base. The hub name is set large with the surname in italic; the
italic is set at a heavier weight than the roman so the two halves carry equal
visual weight. Domains render as five numbered columns (a list below `lg`),
each marked by a short accent rule.

**D5 — Several featured projects (2026-12-12).** Supersedes "one featured
crossover project" in Sections 2 and 8. Projects carry an optional
`featuredOrder`; the hub lists every project that has one, in order, RCMED
first. Current list: RCMED, Flashcard System, Course Booking, this portfolio.
Civil engineering projects join once their details are supplied.

**D6 — RCMED is public (2026-12-12).** Chad confirmed the project is already
public through IEEE papers he co-authored (as "Charles Darwin C. Maddela").
The project and its research entry are `cleared`. Screenshots and data
samples still need their own clearance. (The code repository was private at
the time; see D8.)

**D7 — Sources supplied by Chad (2026-12-13).** These resolve Section 3 TODOs
and add content; they override Section 3 where they differ.
- *CV ("Engr. Maddela - CV.pdf")*: Ayala Land Inc., Project Officer, Jan–Sep
  2025 (ARILLO); **Ortigas Land Corporation**, Project Officer, Apr 2023–Jun
  2024 (Maven @ Capitol Commons, The Empress), a role absent from Section 3;
  SM Development Corporation, Project Engineer, Sep 2022–Apr 2023 (Vine, Glam
  Residences); Quality Assurance Engineer, 2018–2022 (Vine, Trees, Shore, Grass
  Residences), shown at year precision because sources disagree on months.
  Bullets verbatim. Autodesk Certification (2012). CV "Seminars and Trainings"
  entries are typed `training`.
- *Civil projects*: every development on the CV becomes a project tagged
  engineering; ARILLO, Maven @ Capitol Commons and Vine Residences are featured.
- *Publications (EDAS)*: two published CICN 2026 papers with full author
  lists; four accepted papers (one TENCON 2026, three IICAIET 2026), all part
  of RCMED. DOIs to follow.
- *Teaching*: courses are Statics of Rigid Bodies, Dynamics of Rigid Bodies,
  Mechanics of Deformable Bodies, University Physics and STS, taught to
  engineering and technical students. The TUP bullet was updated to match.
- *Flashcard System*: Chad is the sole developer of the system required by
  the Reyes study and has clearance to name it; tagged development + research.
- *Course Booking*: shown as a project for the Zuitt bootcamp.

**D8 — Follow-up answers (2026-12-13).**
- Zuitt Full Stack Web Developer: Feb–Jun 2024 (Section 3 stands; the CV's
  "May" is superseded). Ayala Land ended September 2025. QA Engineer at SMDC is
  shown at year precision only, by choice.
- Excel Excellence and Word for Work are removed from the site.
- Civil project scope, in Chad's words: at Ortigas Land and Ayala Land he was
  Project Officer, in effect assistant project manager on the developer's
  (owner's) side; at Ortigas for a specific building, at Ayala Land for the
  whole ARILLO estate (overall planning, development and construction). Vine
  Residences: Quality Assurance Engineer.
- Author lists for all four accepted papers supplied from EDAS. DOIs are
  optional and added once IEEE Xplore indexes each paper.
- RCMED-WebApp and this portfolio's repository are now public and linked.
  Course Booking links stay hidden until the committed credentials are removed.

**D9 — Featured entry format (2026-12-13).** Every featured project renders
the same three lines: title (followed by `[Organization]` for work inside an
employer's project), a one-line `summary`, then domain tags. `summary` is
required for featured projects. "Arillo" is set in sentence case. The
portfolio's title is "Multi-Discipline Portfolio". Civil summaries are drawn
from public coverage: Arillo (Ayala Land, Inquirer, Dec 2023), Maven @ Capitol
Commons (Ortigas Land, CTBUH Skyscraper Center), Vine Residences (SMDC,
Inquirer). Featured projects now show as a horizontal carousel (scroll-snap,
prev/next arrows, position indicator, no autoplay), so the hub fits one 900px
viewport at 1440 wide again (commit `b7d483d`). The theme control is a single
icon toggle at the top right (default System); the footer follows the old
site's (copyright line, back-to-top button).

**D10 — Credentials from badge pages (2026-12-13).** Chad supplied his
Skillsoft badge links (Accredible) and LinkedIn screenshots of his Primerli
entries.
- Every Skillsoft badge is a "Course Completion" that doesn't expire. CEH v13
  is four Skillsoft prep courses (Malware Threats, Hacking Mobile Platforms,
  Cryptography, Denial of Service), not the EC-Council certification. This
  resolves the CEH scope question; "Certified Ethical Hacker" appears nowhere.
- A `course` credential type is added, and Section 10's "CEH and OWASP
  labelled as modules" is met by the label "Course", the badges' own word.
- Security: 4 CEH v13 courses, 11 OWASP Top 10 courses (A01–A10:2021 plus
  Securing Web Applications), and Security Incident Response: Malware
  Analysis Essentials. Each links to its public verification page.
- Professional: four more Skillsoft courses (AI in Telecommunications, AI in
  Broadcasting and Entertainment, SDN Fundamentals, NFV Fundamentals) and five
  Primerli Industry Foundations entries, whose type is still a TODO.

**D11 — Contact form through the owner's own relay (2026-12-13).** Chad
asked for a message form (email, subject, message) delivered to his Gmail,
in place of email links. Section 6 rules out form services, and his old
site's EmailJS script would break the CSP. The form instead posts to a Google
Apps Script web app deployed from his own account (`contact-relay/`).
- It sends with MailApp (send-only scope) to `charlesmaddela+portfolio@gmail.com`,
  with Reply-To set to the sender. A Gmail filter on that address files
  messages under the "Portfolio" label (created 2026-12-13).
- It keeps nothing: no sheet, no log. The only state is an hourly counter in
  the script cache (20 messages an hour). A honeypot field drops bot posts,
  and every field is length-capped with line breaks stripped.
- The subject is a dropdown, "Portfolio: <field>" for each domain, or the
  sender's own text, which replaces it.
- Only `/contact` widens the CSP: `form-action` and `connect-src` gain the
  relay's Google hosts. The site-wide `connect-src 'none'` is dropped in
  favour of `default-src 'none'`, so no other page can make a request.
- The form works without JavaScript (a plain POST). The page script only
  posts it in the background and reports the result on the page.
- Until `profile.contactEndpoint` is set, `/contact` shows the per-field
  email links instead.

**D12 — Photos (2026-12-14).** Chad asked for photos for a personal touch,
after a design review (front-end-developer agent) of where they would help.
- Case studies show cleared `media` as figures with captions, after the
  prose. RCMED has three screens from its technical presentation (map view,
  detection gallery, architecture); Chad has the project lead's go-ahead.
- `/about` shows Chad's portrait beside the name and bio.
- The hub, `/projects`, the domain pages, `/contact` and the CVs stay
  text-only. No background images.
- Every image is self-hosted under `src/assets/media/` and processed by
  Astro (AVIF/WebP, intrinsic size). Sources are committed with their
  metadata stripped. A content guard and check-dist fail on EXIF, XMP or
  IPTC data, and on a file the content doesn't name.
- A photo that is not Chad's own needs a credit and licence (`credit`).
  Developers' marketing photos are not used without the developer's
  permission: proof of employment does not license their copyright. No
  freely licensed photo of Vine Residences, Arillo or Maven was found
  (Wikimedia Commons, 2026-12-14). Chad chose to keep those three projects
  text-only (2026-12-14).
- Chad approved the RCMED and Flashcard System captions (2026-12-14).
- The old site's CV image (`Portfolio/assetsimage/image/CV.png`) is removed
  on the redirect branch, so old links to it 404.
- The Flashcard System has three screens (review, student analytics, class
  analytics) taken from a local run of its repository on SQLite, with demo
  accounts and demo cards. Production data and storage were not touched.
  Captions say "Demo data".

**D13 — Lead image, no backdrop (2026-12-14). Superseded by D17 (2026-12-25).** Chad asked whether a
case study's images should play as a small carousel behind the title, like a
streaming-service backdrop. The design review (front-end-developer agent)
advised against it, and it is not built:
- text over a photo needs a scrim to meet contrast in both modes (Section 4),
  and a cropped, dimmed screenshot no longer shows anything;
- projects without images would look unfinished beside those with them;
- a carousel needs client JS under the CSP, a pause control (WCAG 2.2.2),
  and costs LCP.

Instead the first cleared image leads: full content width, directly under
the header, uncropped, nothing drawn over it, loaded eagerly. The other
images stay in the Images section. A project without images renders no lead.
Revisit a carousel only if a project has six or more screens.

**D14 — Search indexing (2026-12-14).** Chad wants the site to come up when
someone searches his name.
- `dist/sitemap.xml` is written after the build from each page's canonical
  link; `noindex` pages (CVs, styleguide, filtered `/projects` views, the
  404) are left out. `robots.txt` names the sitemap.
- The hub carries schema.org JSON-LD (`WebSite` and `Person`) built only from
  the profile: name, full and author names, the five intent labels, GitHub
  and LinkedIn. No email, phone or address. The block is hashed into the CSP
  like the other inline scripts.
- Indexing itself is Chad's step: Google Search Console (URL-prefix property,
  HTML-tag verification) and submitting the sitemap; Bing Webmaster Tools can
  import from it.
- The hub's meta description is the profile's `searchDescription`, approved
  by Chad (2026-12-14). It appears in search results only, not on the page,
  so the hub stays without a positioning line.

**D15 — RCMED hosting (2026-12-16).** Chad: RCMED will be hosted on Google
Cloud Platform, not AWS. This corrects the seed data above (Section 3, the TUP
entry and the RCMED stack). The stack and the IT CV's skills and summary now
name Google Cloud Platform; the experience bullet reads "to be hosted on
Google Cloud Platform". The three AWS course credentials are unaffected.

**D16 — Link previews (2026-12-25).** LinkedIn showed no thumbnail for the
site's links: the pages had no Open Graph tags. Every page now carries
`og:title`, `og:description` (where the page has a description), `og:url`,
`og:image` and an X large card. A case study previews with its lead image; every
other page, the CVs included, uses a name card (`src/assets/og/default.png`,
rendered once from `scripts/og/card.html` with the site's fonts by
`scripts/og/make-card.mjs`, so CI needs no browser). Images are 1200x627 JPEG,
or the same ratio at the source's width when the source is narrower. LinkedIn
caches previews: refresh a link once in its Post Inspector after a deploy.

**D17 — "Site and Sheet" redesign (2026-12-25).** From Chad's inspiration
images and immanuelvalencia.dev, reviewed by the designer agent; Chad
approved the direction and its copy.
- Palette: a cool concrete-and-navy neutral ramp (hue 250–258) replaces the
  warm one; domain accents unchanged; a navy band colour for Let's
  collaborate. UI face: Public Sans (OFL, self-hosted); JetBrains Mono kept for
  code-like data (stack lists).
- Images behind text (replaces D13): a photo is the case-study head's
  backdrop, on the right, fading into the page under the text; the scrim is the
  page background, and text sits only where it is at least 90% opaque. UI
  screenshots are blurred behind the head and shown sharp just below, with an
  "Open full size" link; a diagram never goes behind text. Project cards open
  with their image fading into the card. /about's portrait is the head's
  backdrop, never dimmed over the face.
- New sections: sticky header with a Contact button; Institutional
  engagements (organisation logos, Chad's choice over text names); Professional
  snapshot (one figure per domain, counted from content); Research profile
  (paper counts, venues, research projects); Explore my work (featured project
  cards, replacing the carousel); Let's collaborate (domains with their
  audiences, Contact and LinkedIn). The hub scrolls now; the one-viewport rule
  is retired.
- Shore 2 Residences is Shore Residences (Chad's correction): renamed on the
  site and the CVs; only its location is stated, because the area and tower
  figures came from Shore 2. The old address refreshes to the new page.
- Chad approved the draft wording on 2026-12-27: photo alt texts, Research
  profile labels, "Open full size", "All projects", "All publications", and
  the Contact and LinkedIn buttons. The same day the portfolio project got two
  screenshots of the site itself, because it had no image.

**D18 — Project photos and logos (2026-12-25).** Chad has verbal confirmation
to use the developers' marketing images and logos, and his own photos, with
no per-image credit. This reverses D12's text-only choice for the developer
projects. The Arillo and Maven logos are cut from their marketing images (the
photos are cropped clear of the printed logo and copy); Glam's wordmark is part
of its only image. Institution logos: Accenture from Wikimedia Commons; TUP,
Ayala Land, Ortigas Land and FEU Institute of Technology from their own
websites; SMDC cut from the Vine Residences badge Chad supplied. They are shown
in their own colours on white plates, not recoloured. IEEE, PRC, DPWH and CHED
marks are not used (endorsement or government seals); they stay named in text.

**D19 — Skill network on the hub (2026-12-28).** Chad chose LinkedIn banner
option 14 ("Network") and wanted it moving; LinkedIn shows banners still, so
it went on the hub instead, to the right of the name. Security, Development,
Teaching and Research are the linked nodes; Engineering is a small faint node
at the edge (Chad wants it subtle but present). Skills link to their fields;
every label comes from existing content (tests/skill-network.test.ts). Static
SVG first, animated by a bundled script (no style attributes); decorative,
shown from xl up, still under reduced motion, with a pause button (WCAG 2.2.2).
