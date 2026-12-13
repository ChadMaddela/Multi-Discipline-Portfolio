import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatPartialDate, formatPeriods, sortKey, toDatetimeAttr } from '../src/lib/dates.ts';
import { displayName, splitName } from '../src/lib/display-name.ts';
import { indexNumber, selectFeatured } from '../src/lib/featured.ts';
import { isPublishable } from '../src/lib/publish.ts';
import { groupProjectsByRole, selectCredentials, selectExperience, selectProjects } from '../src/lib/select.ts';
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
