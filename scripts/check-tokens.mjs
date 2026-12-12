#!/usr/bin/env node
/**
 * Token discipline lint. Fails when source code bypasses the design tokens.
 *
 *   - Tailwind arbitrary values/variants:  p-[13px], bg-(--x), [&>a]:…
 *   - inline style attributes:             style="…", style={…}
 *   - raw colours outside src/styles:      #abc, rgb(), oklch(), …
 *   - !important anywhere (CSS, or Tailwind's ! modifier in class strings)
 *   - `dark:` variants (modes are tokens, not per-component overrides)
 *   - border widths other than the rule tokens (border, border-2, border-4)
 *
 * Undefined token steps (e.g. p-5) need no rule: `--*: initial` in
 * tokens.css means Tailwind generates no CSS for them.
 *
 * Class rules run on string-literal contents only (Tailwind classes always
 * live in strings), so TypeScript indexing like `a[0]` never trips them.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'src');
const STYLES = join(SRC, 'styles') + sep;
const SCANNED = /\.(astro|ts|tsx|mts|mjs|js|css|html|md|mdx)$/;
/** Files that carry class strings: every .astro file, plus TS under UI dirs. */
const UI_DIRS = ['components', 'layouts', 'pages'].map((dir) => join(SRC, dir) + sep);
const isUiFile = (file) =>
  file.endsWith('.astro') || (/\.(tsx?|js|mjs)$/.test(file) && UI_DIRS.some((dir) => file.startsWith(dir)));

/** Tokens of a class string. */
const CLASS_RULES = [
  { id: 'arbitrary-value', test: /-[[(]/, message: 'Tailwind arbitrary value; add a token instead' },
  { id: 'arbitrary-variant', test: /^\[|:\[/, message: 'Tailwind arbitrary variant; add a named @custom-variant' },
  { id: 'important-modifier', test: /^!|!$/, message: "Tailwind '!' important modifier" },
  { id: 'dark-variant', test: /(^|:)dark:/, message: '`dark:` variant; colour modes live in tokens' },
  {
    id: 'border-width',
    test: /(^|:)border(-[xytrblse])?-(?!(0|2|4)$)\d+$/,
    message: 'Border width outside the rule tokens (border, border-2, border-4)',
  },
];

const LINE_RULES = [
  {
    id: 'style-attribute',
    test: /\sstyle\s*=/,
    where: (file) => /\.(astro|tsx|html|md|mdx)$/.test(file),
    message: 'Inline style attribute (CSP forbids them; use utilities)',
  },
  {
    id: 'raw-colour',
    test: /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{1,5})?\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/,
    where: (file) => !file.startsWith(STYLES),
    message: 'Raw colour outside src/styles; use a semantic colour token',
  },
  {
    id: 'important',
    test: /!important/,
    where: () => true,
    message: '!important',
  },
];

const STRING_LITERAL = /"([^"\\\n]*(?:\\.[^"\\\n]*)*)"|'([^'\\\n]*(?:\\.[^'\\\n]*)*)'|`([^`\\]*(?:\\.[^`\\]*)*)`/g;

function isCommentLine(line) {
  const trimmed = line.trim();
  return /^(\/\/|\/?\*|<!--|\{\/\*)/.test(trimmed);
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (SCANNED.test(entry.name)) yield path;
  }
}

const failures = [];
const report = (file, index, id, message, line) =>
  failures.push(`${relative(ROOT, file)}:${index + 1}  [${id}] ${message}\n    ${line.trim()}`);

for await (const file of walk(SRC)) {
  const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
  lines.forEach((line, index) => {
    if (isCommentLine(line)) return;

    for (const rule of LINE_RULES) {
      if (rule.where(file) && rule.test.test(line)) report(file, index, rule.id, rule.message, line);
    }

    if (!isUiFile(file)) return;
    for (const match of line.matchAll(STRING_LITERAL)) {
      const content = match[1] ?? match[2] ?? match[3] ?? '';
      for (const token of content.split(/\s+/).filter(Boolean)) {
        for (const rule of CLASS_RULES) {
          if (rule.test.test(token)) report(file, index, rule.id, `${rule.message}: "${token}"`, line);
        }
      }
    }
  });
}

if (failures.length > 0) {
  console.error(`check-tokens: ${failures.length} violation(s)\n`);
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('check-tokens: OK');
