/**
 * Guards on the built /security page (dist/security/index.html). Run after
 * `astro build` (npm run verify does). Skipped only when there is no dist/
 * at all; a build without the page fails.
 *
 * Phase 3 constraint: almost none of the work can be shown, so the page may
 * only restate the content layer. These checks pin that down.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { credentials } from '../src/content/credentials.ts';
import { domains } from '../src/content/domains.ts';
import { education } from '../src/content/education.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { isTodo } from '../src/lib/todo.ts';

const dist = new URL('../dist/', import.meta.url);
const page = new URL('security/index.html', dist);
const skip = existsSync(dist) ? false : 'no dist/: run `npm run build` first';

const decode = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

function* todoNotes(value: unknown): Generator<string> {
  if (isTodo(value)) {
    yield value.note;
    return;
  }
  if (typeof value === 'object' && value !== null) {
    for (const item of Object.values(value)) yield* todoNotes(item);
  }
}

describe('/security page', { skip }, () => {
  const load = async () => {
    assert.ok(existsSync(page), 'dist/security/index.html is missing');
    const html = await readFile(page, 'utf8');
    const main = /<main\b[\s\S]*<\/main>/.exec(html)?.[0];
    assert.ok(main, 'no <main> on the page');
    return { html, main };
  };

  it('renders the security role’s bullets verbatim, in order, and nothing else as bullets', async () => {
    const { main } = await load();
    const rendered = [...main.matchAll(/<p data-bullet[^>]*>([\s\S]*?)<\/p>/g)].map((m) => decode(m[1] ?? ''));
    const roles = experience.filter((e) => (e.domains as readonly string[]).includes('security'));
    const expected = roles.flatMap((e) => (Array.isArray(e.bullets) ? e.bullets : []));
    assert.ok(expected.length > 0);
    assert.deepEqual(rendered, expected);
  });

  it('lets no todo() note reach the page (drafts stay unrendered)', async () => {
    const { html } = await load();
    const text = decode(html);
    assert.doesNotMatch(html, /__todo/);
    const all = [credentials, domains, education, experience, profile, projects, research, teaching];
    const notes = all.flatMap((collection) => [...todoNotes(collection)]);
    assert.ok(notes.length > 0);
    for (const note of notes) assert.ok(!text.includes(note), `todo note rendered: ${note.slice(0, 60)}…`);
    assert.doesNotMatch(text, /\bDRAFT\b|\bTODO\b/);
  });

  it('leaves CEH off the page while its scope is unresolved', async () => {
    const ceh = credentials.find((c) => c.id === 'ceh-v13');
    assert.ok(ceh);
    if (!('unresolved' in ceh && ceh.unresolved)) return;
    const { main } = await load();
    assert.doesNotMatch(decode(main), /CEH|Certified Ethical Hacker/);
  });

  it('labels a credential type only where the content layer states one', async () => {
    const { main } = await load();
    const labelled = [...main.matchAll(/data-credential-type="([^"]+)"/g)].map((m) => m[1]);
    const stated = credentials
      .filter((c) => c.group === 'security' && !('unresolved' in c && c.unresolved))
      .flatMap((c) => (typeof c.credentialType === 'string' ? [c.credentialType] : []));
    assert.deepEqual(labelled, stated);
    // No bare type words outside those labels either (e.g. "Certification").
    if (stated.length === 0) assert.doesNotMatch(decode(main), /\b(Certification|Module|Certified)\b/);
  });

  it('shows no images, client material, work address or phone field', async () => {
    const { html, main } = await load();
    assert.doesNotMatch(main, /<img\b|<picture\b|<video\b/);
    assert.doesNotMatch(html, /accenture\.com/i);
    assert.doesNotMatch(html, /\btel:/i);
  });

  it('keeps the RCMED security tag withheld', async () => {
    const { main } = await load();
    assert.doesNotMatch(main, /href="[^"]*\/projects\/rcmed\/"/);
  });
});
