/**
 * Guards on the five built domain routes (dist/<slug>/index.html). Run after
 * `astro build` (npm run verify does). Skipped only when there is no dist/
 * at all; a build without one of the pages fails.
 *
 * The routes may only restate the content layer. The shared checks run on
 * every route; each route then has the checks specific to its content.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { credentials } from '../src/content/credentials.ts';
import { domains } from '../src/content/domains.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { DOMAIN_SLUGS, type DomainSlug } from '../src/lib/domains.ts';
import { selectExperience } from '../src/lib/select.ts';
import { allTodoNotes, decode, dist, h1s, loadPage, skip } from './dist-helpers.ts';

const load = (slug: DomainSlug) => loadPage(slug);

const owner = profile[0];
assert.ok(owner);
const pendingLinkUrls = projects.flatMap((p) =>
  Array.isArray(p.links) ? p.links.filter((l) => l.clearance?.status !== 'cleared').map((l) => l.url) : [],
);
const shownCredentials = (slug: DomainSlug) =>
  credentials.filter((c) => c.group === slug && !('unresolved' in c && c.unresolved));

for (const slug of DOMAIN_SLUGS) {
  describe(`/${slug} (shared guards)`, { skip }, () => {
    const domain = domains.find((d) => d.id === slug);

    it('has exactly one h1, the domain label', async () => {
      const { html } = await load(slug);
      assert.deepEqual(h1s(html), [domain?.label]);
    });

    it('lets no todo() note, TODO or DRAFT reach the page', async () => {
      const { html } = await load(slug);
      const text = decode(html);
      assert.doesNotMatch(html, /__todo/);
      const notes = allTodoNotes;
      assert.ok(notes.length > 0);
      for (const note of notes) assert.ok(!text.includes(note), `todo note rendered: ${note.slice(0, 60)}…`);
      assert.doesNotMatch(text, /\bDRAFT\b|\bTODO\b/);
    });

    it('shows no work address, phone link or images', async () => {
      const { html, main } = await load(slug);
      assert.doesNotMatch(html, /accenture\.com/i);
      assert.doesNotMatch(html, /\btel:/i);
      assert.doesNotMatch(main, /<img\b|<picture\b|<video\b/);
    });

    it('links no gated URL (Course Booking repositories)', async () => {
      const { html } = await load(slug);
      assert.ok(pendingLinkUrls.length > 0);
      for (const url of pendingLinkUrls) assert.ok(!html.includes(url), `pending link rendered: ${url}`);
    });

    it('links only to internal pages that exist (case studies included)', async () => {
      const { main } = await load(slug);
      const internal = [...main.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1] ?? '');
      for (const path of internal) {
        const file = path.endsWith('/') ? `${path}index.html` : path;
        assert.ok(existsSync(new URL(`.${file}`, dist)), `dead internal link: ${path}`);
      }
    });

    it('renders the domain’s dated roles’ bullets verbatim, in order, and nothing else as bullets', async () => {
      const { main } = await load(slug);
      const rendered = [...main.matchAll(/<p data-bullet[^>]*>([\s\S]*?)<\/p>/g)].map((m) => decode(m[1] ?? ''));
      const roles = selectExperience(experience, slug);
      const expected = roles.flatMap((e) => (Array.isArray(e.bullets) ? e.bullets : []));
      assert.deepEqual(rendered, expected);
    });

    it('never mentions the dropped Metrotech Steel role', async () => {
      const { text } = await load(slug);
      assert.ok(!text.includes('Metrotech'));
    });

    it('shows every dated role tagged with this domain', async () => {
      const { text } = await load(slug);
      const rcmedRole = experience.find((e) => e.id === 'tup-rcmed-technical-assistant');
      assert.ok(rcmedRole);
      if (!(rcmedRole.domains as readonly string[]).includes(slug)) return;
      const firstBullet = Array.isArray(rcmedRole.bullets) ? rcmedRole.bullets[0] : undefined;
      assert.ok(firstBullet);
      assert.ok(text.includes(firstBullet), 'RCMED Technical Assistant II role missing');
    });

    it('labels a credential type only where the content layer states one', async () => {
      const { main } = await load(slug);
      const labelled = new Set([...main.matchAll(/data-credential-type="([^"]+)"/g)].map((m) => m[1]));
      const stated = new Set(
        shownCredentials(slug).flatMap((c) => (typeof c.credentialType === 'string' ? [c.credentialType] : [])),
      );
      assert.deepEqual(labelled, stated);
    });
  });
}

describe('/security', { skip }, () => {
  it('presents CEH v13 as Skillsoft courses, never as the certification', async () => {
    const ceh = credentials.filter((c) => c.title.startsWith('CEH v13'));
    assert.ok(ceh.length > 0);
    for (const c of ceh) {
      assert.equal(c.credentialType, 'course');
      assert.equal(c.issuer, 'Skillsoft');
    }
    const { text } = await load('security');
    assert.doesNotMatch(text, /Certified Ethical Hacker|\bCertification\b|\bCertified\b/);
  });

  it('links every security badge to its public verification page', async () => {
    const { main } = await load('security');
    const badges = credentials.flatMap((c) =>
      c.group === 'security' && 'verifyUrl' in c ? [{ id: c.id, url: c.verifyUrl }] : [],
    );
    assert.ok(badges.length > 0);
    for (const b of badges) assert.ok(main.includes(`href="${b.url}"`), `no verify link for ${b.id}`);
  });

  it('keeps the RCMED security tag withheld', async () => {
    const { text } = await load('security');
    assert.ok(!text.includes('RCMED'));
  });
});

describe('/engineering', { skip }, () => {
  it('lists Vine Residences first, as "Main project", under both SMDC roles', async () => {
    const { main } = await load('engineering');
    for (const id of ['smdc-project-engineer', 'smdc-qa-engineer']) {
      const start = main.indexOf(`id="role-${id}"`);
      assert.ok(start > 0, `${id} missing`);
      const block = main.slice(start, main.indexOf('</article>', start));
      assert.equal([...block.matchAll(/data-main-project/g)].length, 1);
      const firstProject = /href="\/projects\/([^/"]+)\/"/.exec(block)?.[1];
      assert.equal(firstProject, 'vine-residences');
    }
  });

  it('sets the PRC license with the honorific and its number', async () => {
    const license = credentials.find((c) => c.id === 'prc-civil-engineer');
    assert.ok(license && 'licenseNo' in license);
    const { text } = await load('engineering');
    assert.ok(text.includes(`${owner.name.honorific} ${owner.name.plain}`));
    assert.ok(text.includes(license.licenseNo));
    assert.ok(text.includes(license.title));
  });

  it('lists every cleared engineering project', async () => {
    const { text } = await load('engineering');
    const expected = projects.filter(
      (p) => (p.domains as readonly string[]).includes('engineering') && p.clearance?.status === 'cleared',
    );
    assert.ok(expected.length >= 9);
    for (const p of expected) assert.ok(text.includes(p.shortTitle), `missing project ${p.id}`);
  });

  it('calls only the Autodesk entry a certification', async () => {
    const { main } = await load('engineering');
    const certified = [...main.matchAll(/data-credential-type="certification"/g)];
    assert.equal(certified.length, shownCredentials('engineering').filter((c) => c.credentialType === 'certification').length);
  });
});

describe('/teaching', { skip }, () => {
  it('lists the five courses in content order', async () => {
    const { main } = await load('teaching');
    const headings = [...main.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => decode(m[1] ?? '').trim());
    const courses = teaching.map((t) => t.course);
    assert.equal(courses.length, 5);
    assert.deepEqual(
      headings.filter((h) => courses.includes(h)),
      courses,
    );
  });
});

describe('/research', { skip }, () => {
  const listed = research.filter((r) => r.listable?.status === 'cleared');
  const publications = listed.flatMap((r) => (Array.isArray(r.publications) ? r.publications : []));

  it('renders every publication’s authors verbatim, in paper order', async () => {
    const { main } = await load('research');
    const rendered = [...main.matchAll(/<p data-authors[^>]*>([\s\S]*?)<\/p>/g)].map((m) => decode(m[1] ?? ''));
    assert.equal(publications.length, 6);
    const byStatus = [...publications.filter((p) => p.status === 'published'), ...publications.filter((p) => p.status === 'accepted')];
    assert.deepEqual(
      rendered,
      byStatus.map((p) => (Array.isArray(p.authors) ? p.authors.join(', ') : '')),
    );
  });

  it('sets the owner’s name in bold once per author list', async () => {
    const { main } = await load('research');
    const lists = [...main.matchAll(/<p data-authors[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1] ?? '');
    for (const list of lists) {
      const bold = [...list.matchAll(/<strong\b[^>]*>([\s\S]*?)<\/strong>/g)].map((m) => decode(m[1] ?? ''));
      assert.deepEqual(bold, [owner.authorName]);
    }
  });

  it('never presents an accepted paper as published', async () => {
    const { text } = await load('research');
    const accepted = text.indexOf('Accepted');
    assert.ok(text.indexOf('Published') < accepted);
    for (const p of publications.filter((x) => x.status === 'accepted')) {
      assert.ok(text.indexOf(p.title) > accepted, `${p.title} is not under Accepted`);
    }
  });

  it('lists Project ROSE as a proposal, never as active or completed', async () => {
    const rose = research.find((r) => r.id === 'project-rose');
    assert.ok(rose && rose.listable?.status === 'cleared');
    assert.equal(rose.status, 'proposal');
    const { main, text } = await load('research');
    assert.ok(text.includes(rose.title));
    const entry = main.slice(main.indexOf(rose.title));
    const block = entry.slice(0, entry.indexOf('</li>'));
    assert.match(block, /Proposal/);
    assert.doesNotMatch(block, /Active|Completed/);
  });
});

describe('/development', { skip }, () => {
  it('shows Course Booking without its gated links', async () => {
    const { main, text } = await load('development');
    assert.ok(text.includes('Course Booking System'));
    assert.doesNotMatch(main, /Course-Booking/);
  });

  it('links the cleared source and live app links', async () => {
    const { main } = await load('development');
    const cleared = projects.flatMap((p) =>
      (p.domains as readonly string[]).includes('development') && Array.isArray(p.links)
        ? p.links.filter((l) => l.clearance?.status === 'cleared').map((l) => l.url)
        : [],
    );
    assert.ok(cleared.some((url) => url.includes('vercel.app')));
    for (const url of cleared) assert.ok(main.includes(`href="${url}"`), `missing link ${url}`);
  });

  it('labels the bootcamps as training and the short courses as courses, never as certifications', async () => {
    const { main } = await load('development');
    const labelled = new Set([...main.matchAll(/data-credential-type="([^"]+)"/g)].map((m) => m[1]));
    assert.deepEqual(labelled, new Set(['training', 'course']));
    assert.doesNotMatch(decode(main), /\bCertification\b|\bCertified\b/);
  });
});

describe('/ (hub domain cards)', { skip }, () => {
  it('names each card link by its visible text, label then audience (WCAG 2.5.3)', () => {
    // loadPage takes a route slug; the hub is dist/index.html itself.
    const main = readFileSync(new URL('index.html', dist), 'utf8');
    for (const domain of domains) {
      const card = new RegExp(`<li[^>]*data-domain-card="${domain.id}"[\\s\\S]*?</li>`).exec(main)?.[0];
      assert.ok(card, `${domain.id}: card not found on the hub`);
      const link = /<a\b[^>]*>[\s\S]*?<\/a>/.exec(card)?.[0];
      assert.ok(link, `${domain.id}: card has no link`);
      assert.doesNotMatch(link, /aria-labelledby|aria-label=/, `${domain.id}: no name override`);
      const text = decode(link).replace(/\s+/g, ' ');
      assert.ok(text.includes(domain.label), `${domain.id} label`);
      if (typeof domain.audience === 'string') {
        const { audience } = domain;
        const phrase = `For ${audience.charAt(0).toLowerCase()}${audience.slice(1)}`;
        assert.ok(text.includes(phrase), `${domain.id} audience: "${phrase}"`);
      }
    }
  });
});
