import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { formatPartialDate, formatPeriods, sortKey, toDatetimeAttr } from '../src/lib/dates.ts';
import { displayName } from '../src/lib/display-name.ts';
import { isPublishable } from '../src/lib/publish.ts';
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
