import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatPartialDate, formatPeriods, sortKey, toDatetimeAttr } from '../src/lib/dates.ts';
import { displayName, splitName } from '../src/lib/display-name.ts';
import { indexNumber, selectFeatured } from '../src/lib/featured.ts';
import { isPublishable } from '../src/lib/publish.ts';
import { projects } from '../src/content/projects.ts';
import { DOMAIN_SLUGS } from '../src/lib/domains.ts';
import { projectAlias, projectAliasScript } from '../src/lib/project-alias.ts';
import {
  PROJECT_FILTERS,
  filterCounts,
  groupProjectsByRole,
  selectCredentials,
  selectExperience,
  selectProjectIndex,
  selectProjects,
} from '../src/lib/select.ts';
import { isTodo, resolved, todo } from '../src/lib/todo.ts';
import { href } from '../src/lib/url.ts';

describe('todo', () => {
  it('round-trips the sentinel', () => {
    const t = todo('unknown title');
    assert.ok(isTodo(t));
    assert.equal(resolved(t), undefined);
    assert.equal(resolved('Known'), 'Known');
    assert.ok(!isTodo({ note: 'x' }));
  });
});

describe('dates', () => {
  it('formats partial dates', () => {
    assert.equal(formatPartialDate('2017'), '2017');
    assert.equal(formatPartialDate('2025-10'), 'Oct 2025');
    assert.equal(formatPartialDate('2027-10-24'), '24 Oct 2027');
    assert.equal(formatPartialDate('present'), 'Present');
  });

  it('combines split terms into one range (TUP)', () => {
    const tup = {
      periods: [
        { start: '2025-10', end: '2025-12' },
        { start: '2026-01', end: '2026-05' },
      ],
      rangeDisplay: 'combined' as const,
    };
    assert.equal(formatPeriods(tup), 'Oct 2025 – May 2026');
    assert.equal(formatPeriods({ ...tup, rangeDisplay: 'separate' }), 'Oct 2025 – Dec 2025; Jan 2026 – May 2026');
  });

  it('renders nothing when any needed date is a todo', () => {
    assert.equal(formatPeriods({ periods: [{ start: todo('start'), end: '2025-09' }] }), undefined);
  });

  it('builds recency keys and refuses unplaceable entries', () => {
    assert.equal(sortKey({ periods: [{ start: '2026-03', end: 'present' }] }), '9999');
    assert.equal(sortKey({ periods: [{ start: todo('s'), end: '2025-09' }] }), '2025-09');
    assert.equal(sortKey({ periods: [{ start: todo('s'), end: todo('e') }], sortAnchor: '2022-09' }), '2022-09');
    assert.equal(sortKey({ periods: [{ start: todo('s'), end: todo('e') }], sortAnchor: todo('a') }), undefined);
  });

  it('emits datetime attributes', () => {
    assert.equal(toDatetimeAttr('2025-10'), '2025-10');
    assert.equal(toDatetimeAttr('present'), undefined);
  });
});

describe('href', () => {
  it('adds trailing slashes to pages under base /', () => {
    assert.equal(href('/', '/'), '/');
    assert.equal(href('/security', '/'), '/security/');
    assert.equal(href('security/', '/'), '/security/');
  });

  it('respects a non-root base', () => {
    assert.equal(href('/', '/Portfolio'), '/Portfolio/');
    assert.equal(href('/security', '/Portfolio/'), '/Portfolio/security/');
  });

  it('leaves files, queries and hashes intact', () => {
    assert.equal(href('/cv.pdf', '/'), '/cv.pdf');
    assert.equal(href('/projects?domain=security', '/'), '/projects/?domain=security');
    assert.equal(href('/about#timeline', '/x'), '/x/about/#timeline');
  });

  it('rejects external URLs', () => {
    assert.throws(() => href('https://example.com', '/'));
    assert.throws(() => href('//example.com', '/'));
  });
});

describe('display name and publishing', () => {
  const name = { plain: 'Chad Maddela', honorific: 'Engr.' };

  it('uses the honorific only when formal', () => {
    assert.equal(displayName(name, { formal: true }), 'Engr. Chad Maddela');
    assert.equal(displayName(name, { formal: false }), 'Chad Maddela');
  });

  it('publishes only cleared entries', () => {
    assert.equal(isPublishable({ clearance: { status: 'pending' } }), false);
    assert.equal(isPublishable({ listable: { status: 'denied' } }), false);
    assert.equal(
      isPublishable({ clearance: { status: 'cleared', clearedBy: 'Project lead', clearedOn: '2026-12' } }),
      true,
    );
  });
});

describe('hub helpers', () => {
  it('splits the plain name into given name and surname', () => {
    assert.deepEqual(splitName('Chad Maddela'), { given: 'Chad', surname: 'Maddela' });
    assert.deepEqual(splitName('  Ana  de la Cruz '), { given: 'Ana', surname: 'de la Cruz' });
    assert.deepEqual(splitName('Prince'), { given: 'Prince', surname: '' });
  });

  it('zero-pads index numbers', () => {
    assert.equal(indexNumber(1), '01');
    assert.equal(indexNumber(5), '05');
    assert.equal(indexNumber(12), '12');
  });

  it('features only cleared projects with a featuredOrder, in order', () => {
    const cleared = { status: 'cleared', clearedBy: 'x', clearedOn: '2026-12-12' } as const;
    const pending = { status: 'pending' } as const;
    const picked = selectFeatured([
      { id: 'c', featuredOrder: 3, clearance: cleared },
      { id: 'hidden', featuredOrder: 1, clearance: pending },
      { id: 'a', featuredOrder: 2, clearance: cleared },
      { id: 'unfeatured', clearance: cleared },
    ]);
    assert.deepEqual(picked.map((p) => p.id), ['a', 'c']);
  });
});

describe('domain route selection', () => {
  const cleared = { status: 'cleared', clearedBy: 'x', clearedOn: '2026-12-12' } as const;
  const pending = { status: 'pending' } as const;

  it('lists a domain’s roles newest first, skipping unknown ones', () => {
    const roles = selectExperience(
      [
        { id: 'old', domains: ['security'], title: 'A', bullets: ['x'], periods: [{ start: '2020', end: '2021' }] },
        { id: 'now', domains: ['security'], title: 'B', bullets: ['x'], periods: [{ start: '2026-03', end: 'present' }] },
        { id: 'other', domains: ['teaching'], title: 'C', bullets: ['x'], periods: [{ start: '2026', end: 'present' }] },
        { id: 'untitled', domains: ['security'], title: todo('title'), bullets: ['x'], periods: [{ start: '2022', end: '2023' }] },
        { id: 'undated', domains: ['security'], title: 'D', bullets: ['x'], periods: [{ start: todo('s'), end: todo('e') }], sortAnchor: todo('a') },
      ] as const,
      'security',
    );
    assert.deepEqual(roles.map((r) => r.id), ['now', 'old']);
  });

  it('leaves unresolved credentials out entirely', () => {
    const picked = selectCredentials(
      [
        { id: 'ceh', group: 'security', unresolved: true },
        { id: 'owasp', group: 'security', unresolved: false },
        { id: 'prc', group: 'engineering', unresolved: false },
      ] as const,
      'security',
    );
    assert.deepEqual(picked.map((c) => c.id), ['owasp']);
  });

  it('lists cleared projects in the domain, featured first', () => {
    const picked = selectProjects(
      [
        { id: 'plain', domains: ['security'], clearance: cleared },
        { id: 'late', domains: ['security', 'development'], clearance: cleared, featuredOrder: 7 },
        { id: 'early', domains: ['security'], clearance: cleared, featuredOrder: 2 },
        { id: 'gated', domains: ['security'], clearance: pending, featuredOrder: 1 },
        { id: 'elsewhere', domains: ['research'], clearance: cleared, featuredOrder: 3 },
      ] as const,
      'security',
    );
    assert.deepEqual(picked.map((p) => p.id), ['early', 'late', 'plain']);
  });
  it('nests projects under the roles shown and keeps the rest apart, in order', () => {
    const { byRole, rest } = groupProjectsByRole(
      [
        { id: 'a', relatedExperience: 'qa' },
        { id: 'rcmed', relatedExperience: 'hidden-role' },
        { id: 'b', relatedExperience: 'qa' },
        { id: 'c', relatedExperience: 'pe' },
        { id: 'solo' },
      ],
      ['pe', 'qa'],
    );
    assert.deepEqual(byRole.get('qa')?.map((p) => p.id), ['a', 'b']);
    assert.deepEqual(byRole.get('pe')?.map((p) => p.id), ['c']);
    assert.deepEqual(rest.map((p) => p.id), ['rcmed', 'solo']);
  });
});

describe('projects index selection', () => {
  const cleared = { status: 'cleared', clearedBy: 'x', clearedOn: '2026-12-12' } as const;
  const content = projects.map((p) => ({ ...p, clearance: p.clearance ?? { status: 'pending' as const } }));

  it('lists every publishable project under All, in content order', () => {
    const ids = selectProjectIndex(content, 'all').map((p) => p.id);
    assert.deepEqual(
      ids,
      content.filter((p) => isPublishable(p)).map((p) => p.id),
    );
    assert.equal(ids[0], 'rcmed');
  });

  it('files only the portfolio under Security, and nothing under Teaching', () => {
    assert.deepEqual(selectProjectIndex(content, 'security').map((p) => p.id), ['portfolio']);
    assert.deepEqual(selectProjectIndex(content, 'teaching'), []);
  });

  it('ranks a domain view like the domain route (featured first)', () => {
    for (const slug of DOMAIN_SLUGS) {
      assert.deepEqual(selectProjectIndex(content, slug), selectProjects(content, slug));
    }
  });

  it('excludes pending and denied projects, and reads only `domains`', () => {
    const fixtures = [
      { id: 'ok', domains: ['security'], clearance: cleared },
      { id: 'pending', domains: ['security'], clearance: { status: 'pending' } },
      { id: 'denied', domains: ['security'], clearance: { status: 'denied' } },
      { id: 'withheld', domains: ['research'], domainTodos: [todo('security tag')], clearance: cleared },
    ] as const;
    assert.deepEqual(selectProjectIndex(fixtures, 'all').map((p) => p.id), ['ok', 'withheld']);
    assert.deepEqual(selectProjectIndex(fixtures, 'security').map((p) => p.id), ['ok']);
    assert.deepEqual(filterCounts(fixtures), {
      all: 2,
      engineering: 0,
      teaching: 0,
      research: 1,
      security: 1,
      development: 0,
    });
  });

  it('keeps filter paths and project ids apart', () => {
    const ids = new Set(projects.map((p) => p.id));
    for (const filter of PROJECT_FILTERS) assert.ok(!ids.has(filter), `project id "${filter}" shadows a filter view`);
  });
});

describe('?domain= alias', () => {
  const slugs = DOMAIN_SLUGS;

  it('sends a known domain to its view, case and space aside', () => {
    assert.equal(projectAlias('?domain=security', slugs, '/'), '/projects/security/');
    assert.equal(projectAlias('?domain=SECURITY', slugs, '/'), '/projects/security/');
    assert.equal(projectAlias('?domain=%20Research%20&x=1', slugs, '/'), '/projects/research/');
  });

  it('stays on All for all, unknown, empty, missing or repeated values', () => {
    for (const search of ['?domain=all', '?domain=civil', '?domain=', '', '?x=security', '?domain=security&domain=research']) {
      assert.equal(projectAlias(search, slugs, '/'), undefined, search);
    }
  });

  it('respects a non-root base', () => {
    assert.equal(projectAlias('?domain=teaching', slugs, '/Portfolio/'), '/Portfolio/projects/teaching/');
    assert.equal(projectAlias('?domain=teaching', slugs, '/Portfolio'), '/Portfolio/projects/teaching/');
  });

  it('runs as a self-contained inline script and keeps the hash', () => {
    const run = (search: string, hash = '') => {
      const replaced: string[] = [];
      const location = { search, hash, replace: (url: string) => replaced.push(url) };
      new Function('location', projectAliasScript(slugs, '/x/'))(location);
      return replaced;
    };
    assert.deepEqual(run('?domain=Dev'), []);
    assert.deepEqual(run('?domain=development', '#list'), ['/x/projects/development/#list']);
    assert.deepEqual(run('?domain=all'), []);
  });
});
