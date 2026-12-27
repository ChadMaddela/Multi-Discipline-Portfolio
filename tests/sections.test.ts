/**
 * "Site and Sheet" sections (2026-12-25): the hub's order, Institutional
 * engagements, Professional snapshot, Research profile, Let's collaborate.
 * Figures must come from content, never typed in.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { credentials as rawCredentials } from '../src/content/credentials.ts';
import { domains } from '../src/content/domains.ts';
import { education } from '../src/content/education.ts';
import { experience } from '../src/content/experience.ts';
import { projects as rawProjects } from '../src/content/projects.ts';
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { engagementsFrom, INSTITUTION_LOGOS } from '../src/lib/institutions.ts';
import { selectCredentials, selectProjectIndex, selectTimeline } from '../src/lib/select.ts';
import { computeSnapshot } from '../src/lib/snapshot.ts';
import { CredentialCollection } from '../src/schemas/credentials.ts';
import { ProjectCollection } from '../src/schemas/projects.ts';
import { decode, loadPage, skip } from './dist-helpers.ts';

// As the site sees them: parsed by the schemas (defaults and transforms applied).
const projects = ProjectCollection.parse(rawProjects);
const credentials = CredentialCollection.parse(rawCredentials);
const publications = research.flatMap((entry) => (Array.isArray(entry.publications) ? entry.publications : []));

describe('Professional snapshot (computed)', () => {
  const cells = computeSnapshot({
    projects,
    teachingCourses: teaching.filter((course) => course.domains.includes('teaching')).length,
    publications,
    securityCredentials: selectCredentials(credentials, 'security').length,
  });

  it('has one cell per domain, in hub order', () => {
    assert.deepEqual(
      cells.map((cell) => cell.domain),
      ['engineering', 'teaching', 'research', 'security', 'development'],
    );
  });

  it('counts developments and software projects from the publishable projects', () => {
    const shown = selectProjectIndex(projects, 'all');
    assert.equal(cells[0]?.value, shown.filter((p) => p.organization !== undefined).length);
    assert.equal(cells[4]?.value, selectProjectIndex(projects, 'development').length);
  });

  it('labels papers with their real statuses', () => {
    const published = publications.filter((p) => p.status === 'published').length;
    const accepted = publications.filter((p) => p.status === 'accepted').length;
    assert.equal(cells[2]?.value, publications.length);
    assert.equal(cells[2]?.label, `conference papers (${published} published, ${accepted} accepted)`);
  });

  it('drops a domain with nothing to count', () => {
    const empty = computeSnapshot({ projects: [], teachingCourses: 0, publications: [], securityCredentials: 3 });
    assert.deepEqual(empty.map((cell) => cell.domain), ['security']);
  });
});

describe('Institutional engagements (content)', () => {
  it('has a logo for every employer on the timeline and every school', () => {
    const names = [...selectTimeline(experience).map((role) => role.org), ...education.map((d) => d.institution)];
    for (const name of names) assert.ok(INSTITUTION_LOGOS[name], `no logo for ${name}`);
  });

  it('lists each organisation once, in first-seen order', () => {
    assert.deepEqual(
      engagementsFrom(['Accenture', 'TUP Manila', 'Accenture', 'Unknown Org']).map((e) => e.name),
      ['Accenture', 'TUP Manila'],
    );
  });
});

describe('hub sections (built)', { skip }, () => {
  it('runs hero, engagements, domains, snapshot, work, collaborate, in that order', async () => {
    const { main } = await loadPage('.');
    const order = ['data-hub-actions', 'data-engagements', 'data-domain-index', 'data-snapshot', 'data-explore', 'data-collaborate'].map(
      (marker) => main.indexOf(marker),
    );
    for (const at of order) assert.ok(at > -1);
    assert.deepEqual([...order].sort((a, b) => a - b), order);
  });

  it('names every engagement logo in its alt text on the hub', async () => {
    const { main } = await loadPage('.');
    const block = main.slice(main.indexOf('data-engagements'), main.indexOf('data-domain-index'));
    const alts = [...block.matchAll(/<img\b[^>]*\balt="([^"]+)"/g)].map((m) => decode(m[1] ?? ''));
    const expected = engagementsFrom([...selectTimeline(experience).map((r) => r.org), ...education.map((d) => d.institution)]);
    assert.deepEqual(alts, expected.map((e) => e.name));
  });

  it('pairs every domain with its audience in Let’s collaborate, with no email or phone', async () => {
    const { main } = await loadPage('.');
    const band = main.slice(main.indexOf('data-collaborate'));
    for (const domain of domains) assert.ok(decode(band).includes(domain.audience), domain.id);
    assert.doesNotMatch(band, /mailto:|tel:/);
  });
});
