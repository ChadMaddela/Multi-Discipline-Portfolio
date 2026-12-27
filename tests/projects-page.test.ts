/**
 * Guards on the built /projects pages (dist/projects/**). They read the HTML
 * as shipped, with no script run, so passing them means the filter works
 * with JS disabled: every view is its own page with the right list, the
 * right pill current, and the right count.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { domains } from '../src/content/domains.ts';
import { projects } from '../src/content/projects.ts';
import { PROJECT_FILTERS, selectProjectIndex, type ProjectFilter } from '../src/lib/select.ts';
import type { ProjectInput } from '../src/schemas/projects.ts';

/** Old project addresses kept as refresh stubs (src/pages/projects/<old>/). */
const MOVED = ['shore-2-residences'] as const;
import { assertSharedGuards, decode, dist, h1s, loadPage, skip } from './dist-helpers.ts';

/** Content entries with the schema's default clearance applied. */
const entries = (projects as ProjectInput[]).map((p) => ({ ...p, clearance: p.clearance ?? { status: 'pending' as const } }));
const publishable = selectProjectIndex(entries, 'all');

const routeOf = (filter: ProjectFilter) => (filter === 'all' ? 'projects' : `projects/${filter}`);
const hrefOf = (filter: ProjectFilter) => (filter === 'all' ? '/projects/' : `/projects/${filter}/`);
const labelOf = (filter: ProjectFilter) => domains.find((d) => d.id === filter)?.shortLabel;

const filterNav = (main: string) => /<nav\b[^>]*data-project-filter[^>]*>[\s\S]*?<\/nav>/.exec(main)?.[0];
const listedIds = (main: string) => [...main.matchAll(/<li data-project="([^"]+)"/g)].map((m) => m[1]);
const rows = (main: string) =>
  [...main.matchAll(/<li data-project="([^"]+)"[\s\S]*?<\/article>/g)].map((m) => ({ id: m[1], html: m[0] }));

async function* htmlFiles(dir: string): AsyncGenerator<string> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}
const distDir = fileURLToPath(dist);
const relative = (path: string) => path.slice(distDir.length).replaceAll('\\', '/');

describe('/projects index views', { skip }, () => {
  it('has six views: All, then the five domains', () => {
    assert.deepEqual(PROJECT_FILTERS, ['all', 'engineering', 'teaching', 'research', 'security', 'development']);
    assert.equal(publishable.length, 12);
  });

  for (const filter of PROJECT_FILTERS) {
    describe(`/${routeOf(filter)}/`, () => {
      const expected = selectProjectIndex(entries, filter).map((p) => p.id);

      it('lists exactly the expected projects, in order', async () => {
        const { main } = await loadPage(routeOf(filter));
        assert.deepEqual(listedIds(main), expected);
      });

      it('marks exactly one pill current, the right one', async () => {
        const { main } = await loadPage(routeOf(filter));
        const nav = filterNav(main);
        assert.ok(nav, 'no filter nav');
        assert.match(nav, /aria-label="Filter projects by domain"/);
        const current = [...nav.matchAll(/<a href="([^"]+)"[^>]*aria-current="page"/g)].map((m) => m[1]);
        assert.deepEqual(current, [hrefOf(filter)]);
        assert.doesNotMatch(nav, /<button\b|aria-pressed|tabindex/);
        const pills = [...nav.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
        assert.deepEqual(pills, PROJECT_FILTERS.map(hrefOf));
      });

      it('states a count that matches the list', async () => {
        const { main } = await loadPage(routeOf(filter));
        const line = /<p data-project-count[^>]*>([\s\S]*?)<\/p>/.exec(main)?.[1];
        assert.ok(line !== undefined, 'no count line');
        const text = decode(line).replace(/\s+/g, ' ').trim();
        const label = labelOf(filter);
        if (expected.length === 0) {
          assert.equal(text, `No projects tagged ${label} yet.`);
          assert.match(line, new RegExp(`href="/${filter}/"`));
          assert.doesNotMatch(main, /<li data-project=/);
          assert.doesNotMatch(main, /<ul\b[^>]*>\s*<\/ul>/);
        } else {
          const noun = expected.length === 1 ? 'project' : 'projects';
          assert.equal(text, filter === 'all' ? `${expected.length} ${noun}` : `${expected.length} ${noun} tagged ${label}`);
        }
      });

      it('shows each pill’s own count', async () => {
        const { main } = await loadPage(routeOf(filter));
        const nav = filterNav(main) ?? '';
        const counts = [...nav.matchAll(/<span class="tabular-nums">(\d+)<\/span>/g)].map((m) => Number(m[1]));
        assert.deepEqual(counts, PROJECT_FILTERS.map((f) => selectProjectIndex(entries, f).length));
      });

      it('names the view in the <title>', async () => {
        const { html } = await loadPage(routeOf(filter));
        const title = decode(/<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? '');
        assert.ok(title.startsWith(filter === 'all' ? 'Projects · ' : `${labelOf(filter)} projects · `), title);
      });

      it(filter === 'all' ? 'is indexable' : 'is noindex, follow, canonical to itself', async () => {
        const { html } = await loadPage(routeOf(filter));
        const robots = /<meta name="robots" content="([^"]+)"/.exec(html)?.[1];
        assert.equal(robots, filter === 'all' ? undefined : 'noindex, follow');
        const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
        assert.ok(canonical?.endsWith(hrefOf(filter)), `canonical ${canonical}`);
      });

      it('shows every domain tag and accent segment on each row', async () => {
        const { main } = await loadPage(routeOf(filter));
        assert.equal(rows(main).length, expected.length);
        for (const row of rows(main)) {
          const project = entries.find((p) => p.id === row.id);
          assert.ok(project);
          const tags = [...row.html.matchAll(/data-domain="([^"]+)"/g)].map((m) => m[1]);
          // Each tag appears twice: its accent-bar segment and its DomainTag.
          assert.deepEqual(tags, [...project.domains, ...project.domains]);
          assert.match(row.html, new RegExp(`<h2 id="project-${row.id}"[^>]*>\\s*<a href="/projects/${row.id}/"`));
        }
      });

      it('makes each card one link to its case study, with the title-block footer', async () => {
        const { main } = await loadPage(routeOf(filter));
        for (const row of rows(main)) {
          const project = entries.find((p) => p.id === row.id);
          assert.ok(project);
          const links = [...row.html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
          assert.deepEqual(links, [`/projects/${row.id}/`], `${row.id}: card links`);
          const text = decode(row.html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
          if (project.organization) {
            assert.ok(text.includes(project.organization), `${row.id}: organization`);
            if (project.role) assert.ok(text.includes(project.role), `${row.id}: role`);
          } else if (project.stack) {
            const n = project.stack.length;
            assert.ok(text.includes(`${n} ${n === 1 ? 'tool' : 'tools'}`), `${row.id}: tool count`);
          }
        }
      });

      it('passes the shared page guards and has one h1', async () => {
        const { html } = await loadPage(routeOf(filter));
        assertSharedGuards(html);
        assert.deepEqual(h1s(html), ['Projects']);
      });
    });
  }

  it('lists RCMED first under All', async () => {
    const { main } = await loadPage('projects');
    assert.equal(listedIds(main)[0], 'rcmed');
  });

  it('never files RCMED under Security, nor shows it a Security tag', async () => {
    const rcmed = entries.find((p) => p.id === 'rcmed');
    assert.ok(rcmed && (rcmed.domainTodos?.length ?? 0) > 0);
    assert.ok(!(rcmed.domains as readonly string[]).includes('security'));
    const security = await loadPage('projects/security');
    assert.ok(!listedIds(security.main).includes('rcmed'));
    for (const filter of PROJECT_FILTERS) {
      const { main } = await loadPage(routeOf(filter));
      const row = rows(main).find((r) => r.id === 'rcmed');
      if (row) assert.doesNotMatch(row.html, /data-domain="security"|>Security</);
    }
    const page = await loadPage('projects/rcmed');
    assert.doesNotMatch(page.main, /data-domain="security"|>Security</);
  });
});

describe('/projects site-wide rules', { skip }, () => {
  it('puts the filter nav on the six index views only, and the alias script on /projects/ only', async () => {
    const withFilter: string[] = [];
    const withAlias: string[] = [];
    for await (const file of htmlFiles(distDir)) {
      const html = await readFile(file, 'utf8');
      if (html.includes('data-project-filter')) withFilter.push(relative(file));
      if (/<script[^>]*data-prelude/.test(html) || html.includes('location.replace')) withAlias.push(relative(file));
    }
    assert.deepEqual(withFilter.sort(), PROJECT_FILTERS.map((f) => `${routeOf(f)}/index.html`).sort());
    assert.deepEqual(withAlias, ['projects/index.html']);
  });

  it('never emits a ?domain= link', async () => {
    for await (const file of htmlFiles(distDir)) {
      const html = await readFile(file, 'utf8');
      assert.doesNotMatch(html, /href="[^"]*\?domain=/, relative(file));
    }
  });

  it('has no /projects/all/ page', () => {
    assert.ok(!existsSync(new URL('projects/all/index.html', dist)));
  });
});

describe('/projects/<id>/ case studies', { skip }, () => {
  it('keeps each renamed project\'s old address as a noindex refresh to the new one', async () => {
    const html = await readFile(new URL('projects/shore-2-residences/index.html', dist), 'utf8');
    assert.match(html, /<meta http-equiv="refresh" content="0;url=\/projects\/shore-residences\/"/);
    assert.match(html, /<meta name="robots" content="noindex, follow"/);
  });

  it('exists for every publishable project and no other', async () => {
    const built = (await readdir(new URL('projects/', dist), { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .filter((name) => !(PROJECT_FILTERS as readonly string[]).includes(name))
      .filter((name) => !(MOVED as readonly string[]).includes(name));
    assert.deepEqual(built.sort(), publishable.map((p) => p.id).sort());
  });

  for (const project of publishable) {
    describe(project.id, () => {
      it('has one h1, the project title, and no filter pills', async () => {
        const { html, main } = await loadPage(`projects/${project.id}`);
        assert.deepEqual(h1s(html), [project.title]);
        assert.doesNotMatch(main, /data-project-filter/);
      });

      it('passes the shared page guards', async () => {
        const { html } = await loadPage(`projects/${project.id}`);
        assertSharedGuards(html);
      });

      it('shows exactly its cleared media, each image self-hosted with alt and size', async () => {
        const { main } = await loadPage(`projects/${project.id}`);
        const cleared = project.media.filter((m) => m.clearance?.status === 'cleared');
        const figures = [...main.matchAll(/data-media="([^"]+)"/g)].map((m) => m[1]);
        assert.deepEqual(figures, cleared.map((m) => m.src));
        assert.doesNotMatch(main, /<video\b/);
        const images = main.match(/<img\b[^>]*>/g) ?? [];
        for (const img of images) {
          assert.match(img, /\bsrc="\/_astro\//, 'self-hosted, processed by Astro');
          assert.match(img, /\bwidth="\d+"/);
          assert.match(img, /\bheight="\d+"/);
        }
        // Described images: one per cleared image, in order, with its alt.
        const described = images.filter((img) => !/\balt(=""|(?=[\s>]))/.test(img));
        assert.deepEqual(
          described.map((img) => decode(/\balt="([^"]*)"/.exec(img)?.[1] ?? '')),
          cleared.map((m) => m.alt),
        );
        // Decorative images: only a screenshot's blurred copy behind the head and the logo.
        const decorative = images.length - described.length;
        const blurredCopy = cleared[0]?.kind === 'screen' ? 1 : 0;
        const logo = project.logo && cleared.length > 0 ? 1 : 0;
        assert.equal(decorative, blurredCopy + logo);
        for (const srcset of main.matchAll(/srcset="([^"]+)"/g)) {
          for (const candidate of (srcset[1] ?? '').split(',')) assert.match(candidate.trim(), /^\/_astro\//);
        }
      });

      it('puts its first cleared image behind the head, the only images loaded eagerly', async () => {
        const { main } = await loadPage(`projects/${project.id}`);
        const cleared = project.media.filter((m) => m.clearance?.status === 'cleared');
        const lead = cleared[0]?.kind === 'diagram' ? undefined : cleared[0];
        // A photo lead is the head's described image; a screenshot lead is
        // decorative there and listed under Images, with its caption.
        const leads = [...main.matchAll(/data-media="([^"]+)" data-media-lead/g)].map((m) => m[1]);
        assert.deepEqual(leads, lead && lead.kind !== 'screen' ? [lead.src] : []);
        const firstSection = main.indexOf('<section');
        const before = firstSection === -1 ? main : main.slice(0, firstSection);
        const eagerAll = (main.match(/<img\b[^>]*>/g) ?? []).filter((img) => /loading="eager"/.test(img));
        const eagerHead = (before.match(/<img\b[^>]*>/g) ?? []).filter((img) => /loading="eager"/.test(img));
        assert.equal(eagerAll.length, eagerHead.length, 'eager images only in the head');
        assert.equal(eagerAll.length > 0, lead !== undefined);
        if (lead) {
          assert.match(main, /class="backdrop[^"]*" data-variant="hero"/);
          if (lead.kind === 'screen') {
            assert.match(main, /data-kind="screen"[\s\S]*<h1/);
            const images = main.slice(main.indexOf('id="images"'));
            assert.ok(main.includes('id="images"') && images.includes(`data-media="${lead.src}"`), 'screenshot lead missing from Images');
          }
        }
      });

      it('links exactly its cleared links (and the credits of its cleared media)', async () => {
        const { main } = await loadPage(`projects/${project.id}`);
        const external = [...main.matchAll(/href="(https:[^"]+)"/g)].map((m) => m[1]);
        const cleared = Array.isArray(project.links)
          ? project.links.filter((l) => l.clearance?.status === 'cleared').map((l) => l.url)
          : [];
        const credits = project.media.flatMap((m) =>
          m.clearance?.status === 'cleared' && m.credit ? [m.credit.source] : [],
        );
        assert.deepEqual(external, [...credits, ...cleared]);
      });

      it('shows its domain tags and the [organization] when it has one', async () => {
        const { text } = await loadPage(`projects/${project.id}`);
        for (const slug of project.domains) assert.ok(text.includes(labelOf(slug) ?? '?'), `missing tag ${slug}`);
        if (project.organization) assert.ok(text.includes(`[${project.organization}]`));
      });
    });
  }

  it('renders RCMED: problem, approach, its three cleared screens with captions, stack, link, role', async () => {
    const rcmed = publishable.find((p) => p.id === 'rcmed');
    assert.ok(rcmed);
    assert.deepEqual(rcmed.media.map((m) => m.src), ['rcmed/map.webp', 'rcmed/detections.webp', 'rcmed/architecture.webp']);
    const { text } = await loadPage('projects/rcmed');
    for (const item of rcmed.media) assert.ok(item.caption && text.includes(item.caption), `caption ${item.src}`);
    assert.ok(typeof rcmed.problem === 'string' && text.includes(rcmed.problem));
    assert.ok(typeof rcmed.approach === 'string' && text.includes(rcmed.approach));
    for (const item of rcmed.stack ?? []) assert.ok(text.includes(item));
    assert.ok(text.includes('Technical Assistant II'));
    assert.doesNotMatch(text, /\bOutcome\b/);
  });

  it('shows Course Booking without any link', async () => {
    const { main, text } = await loadPage('projects/course-booking');
    assert.doesNotMatch(main, /Course-Booking|href="https:/);
    assert.doesNotMatch(text, /\bLinks?\b/);
  });
});
