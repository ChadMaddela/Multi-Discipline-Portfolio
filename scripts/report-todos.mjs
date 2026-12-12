#!/usr/bin/env node
/**
 * Lists every TODO sentinel in the content layer with file:line, collection,
 * entry id, field path and note. Reads the actual data (so sentinels built by
 * helpers are included), then maps each back to its source line.
 *
 * Also lists stray `todo(` calls outside src/content (there should be none).
 * Report only: always exits 0.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONTENT = join(ROOT, 'src', 'content');

const isTodo = (v) => typeof v === 'object' && v !== null && v.__todo === true;

function* findTodos(value, path = []) {
  if (isTodo(value)) {
    yield { path, note: value.note };
    return;
  }
  if (Array.isArray(value)) {
    for (const [i, item] of value.entries()) yield* findTodos(item, [...path, i]);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, item] of Object.entries(value)) yield* findTodos(item, [...path, key]);
  }
}

/** Line of the field: first `key:` line after the entry's `id:` line. */
function locate(lines, id, path) {
  const idLine = lines.findIndex((line) => new RegExp(`\\bid:\\s*['"]${id}['"]`).test(line));
  const keys = path.filter((p) => typeof p === 'string');
  let from = Math.max(idLine, 0);
  for (const key of keys) {
    const found = lines.findIndex((line, i) => i >= from && new RegExp(`\\b${key}:`).test(line));
    if (found !== -1) from = found;
  }
  return from + 1;
}

/** Disclosure gates still open: clearance/listable objects not yet cleared. */
function* findPendingClearances(value, path = []) {
  if (Array.isArray(value)) {
    for (const [i, item] of value.entries()) yield* findPendingClearances(item, [...path, i]);
    return;
  }
  if (typeof value !== 'object' || value === null || isTodo(value)) return;
  for (const [key, item] of Object.entries(value)) {
    if ((key === 'clearance' || key === 'listable') && item?.status !== 'cleared') {
      yield { path: [...path, key], note: `disclosure gate: ${item?.status ?? 'pending'}` };
    } else {
      yield* findPendingClearances(item, [...path, key]);
    }
  }
}

const rows = [];
const gates = [];
const files = (await readdir(CONTENT)).filter((f) => f.endsWith('.ts')).sort();
for (const file of files) {
  const fullPath = join(CONTENT, file);
  const lines = (await readFile(fullPath, 'utf8')).split(/\r?\n/);
  const module = await import(pathToFileURL(fullPath).href);
  for (const [collection, entries] of Object.entries(module)) {
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      for (const { path, note } of findTodos(entry)) {
        rows.push({
          where: `${relative(ROOT, fullPath).replaceAll('\\', '/')}:${locate(lines, entry.id, path)}`,
          field: `${collection} › ${entry.id} › ${path.join('.')}`,
          note,
        });
      }
      for (const { path, note } of findPendingClearances(entry)) {
        gates.push({
          where: `${relative(ROOT, fullPath).replaceAll('\\', '/')}:${locate(lines, entry.id, path)}`,
          field: `${collection} › ${entry.id} › ${path.join('.')}`,
          note,
        });
      }
    }
  }
}

const print = (title, list) => {
  console.log(`${title}: ${list.length}\n`);
  const width = Math.max(0, ...list.map((r) => r.where.length));
  for (const row of list) {
    console.log(`${row.where.padEnd(width)}  ${row.field}\n${' '.repeat(width)}    ${row.note}`);
  }
};
print('Content TODOs', rows);
console.log('');
print('Pending disclosure gates (render nothing until cleared)', gates);

// Stray todo( calls outside the content layer.
const stray = [];
async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path !== CONTENT) await scan(path);
    } else if (/\.(astro|ts|tsx)$/.test(entry.name)) {
      const lines = (await readFile(path, 'utf8')).split(/\r?\n/);
      lines.forEach((line, i) => {
        const isComment = /^\s*(\/\/|\/?\*|<!--)/.test(line);
        if (!isComment && /\btodo\(\s*['"`]/.test(line)) stray.push(`${relative(ROOT, path)}:${i + 1}  ${line.trim()}`);
      });
    }
  }
}
await scan(join(ROOT, 'src'));
console.log(`\nStray todo() calls outside src/content: ${stray.length}`);
for (const line of stray) console.log(`  ${line}`);
