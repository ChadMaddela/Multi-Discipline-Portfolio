/**
 * Shared helpers for the tests that read built pages in dist/ (not a test
 * file itself: the runner only picks up *.test.ts).
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

import { credentials } from '../src/content/credentials.ts';
import { domains } from '../src/content/domains.ts';
import { education } from '../src/content/education.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { isTodo } from '../src/lib/todo.ts';

export const dist = new URL('../dist/', import.meta.url);

/** `skip` option for describe(): skipped only when there is no dist/ at all. */
export const skip = existsSync(dist) ? false : 'no dist/: run `npm run build` first';

/** Text content of an HTML fragment: tags stripped, entities decoded. */
export const decode = (html: string) =>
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

/** Every todo() note in the content layer. None may reach a page. */
export const allTodoNotes = [credentials, domains, education, experience, profile, projects, research, teaching].flatMap(
  (collection) => [...todoNotes(collection)],
);

/** A built page by its route ("security", "projects/rcmed"): full html, <main>, and main's text. */
export const loadPage = async (route: string) => {
  const page = new URL(`${route}/index.html`, dist);
  assert.ok(existsSync(page), `dist/${route}/index.html is missing`);
  const html = await readFile(page, 'utf8');
  const main = /<main\b[\s\S]*<\/main>/.exec(html)?.[0];
  assert.ok(main, 'no <main> on the page');
  return { html, main, text: decode(main) };
};

/** Text of every h1 on the page. */
export const h1s = (html: string) => [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => decode(m[1] ?? '').trim());

/** The guards every content page shares: no todo note, TODO or DRAFT; no work address or phone link. */
export const assertSharedGuards = (html: string) => {
  const text = decode(html);
  assert.doesNotMatch(html, /__todo/);
  assert.ok(allTodoNotes.length > 0);
  for (const note of allTodoNotes) assert.ok(!text.includes(note), `todo note rendered: ${note.slice(0, 60)}…`);
  assert.doesNotMatch(text, /\bDRAFT\b|\bTODO\b/);
  assert.doesNotMatch(html, /accenture\.com/i);
  assert.doesNotMatch(html, /\btel:/i);
};
