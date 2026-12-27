#!/usr/bin/env node
/**
 * WCAG 2.1 contrast gate for the semantic colour tokens, in both modes.
 *
 * Reads the real CSS (no duplicated values): primitives from the :root block
 * in tokens.css, semantic light-dark() pairs from @theme, and per-domain
 * accent pairs from the [data-domain] blocks in themes.css.
 *
 * culori (devDependency) is used for OKLCH → sRGB conversion with CSS Color 4
 * gamut mapping, so ratios match what browsers actually paint. Writing a
 * correct OKLCH gamut mapper by hand is not worth the risk for a gate.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parse, toGamut, wcagContrast } from 'culori';

const read = (path) => readFile(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8');
const [tokensCss, themesCss] = await Promise.all([read('src/styles/tokens.css'), read('src/styles/themes.css')]);

const DOMAINS = ['engineering', 'teaching', 'research', 'security', 'development'];
const MODES = ['light', 'dark'];

/** Body of the first block whose header matches `header`. Brace-balanced. */
function blockBody(css, header) {
  const start = css.search(header);
  if (start === -1) throw new Error(`Block not found: ${header}`);
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') depth -= 1;
    if (depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`Unbalanced block: ${header}`);
}

function declarations(body) {
  const stripped = body.replace(/\/\*[\s\S]*?\*\//g, '');
  const map = new Map();
  for (const match of stripped.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    map.set(match[1], match[2].trim());
  }
  return map;
}

const primitives = declarations(blockBody(tokensCss, /:root\s*\{/));
const theme = declarations(blockBody(tokensCss, /@theme\s*\{/));
const domainScopes = new Map(
  DOMAINS.map((d) => [d, declarations(blockBody(themesCss, new RegExp(`\\[data-domain='${d}'\\]\\s*\\{`)))]),
);

const gamut = toGamut('rgb', 'oklch');

/** Resolve a token value for a mode: light-dark() then var() chains. */
function resolve(value, mode, scope = new Map(), seen = new Set()) {
  const lightDark = /^light-dark\(\s*(var\([^)]*\)|[^,]+)\s*,\s*(var\([^)]*\)|[^)]+)\s*\)$/.exec(value);
  if (lightDark) return resolve(mode === 'light' ? lightDark[1] : lightDark[2], mode, scope, seen);
  const ref = /^var\(\s*(--[\w-]+)\s*\)$/.exec(value);
  if (ref) {
    const name = ref[1];
    if (seen.has(name)) throw new Error(`Cycle at ${name}`);
    seen.add(name);
    const next = scope.get(name) ?? theme.get(name) ?? primitives.get(name);
    if (next === undefined) throw new Error(`Undefined token ${name}`);
    return resolve(next, mode, scope, seen);
  }
  const colour = parse(value);
  if (!colour) throw new Error(`Unparseable colour: ${value}`);
  return gamut(colour);
}

const token = (name, mode, scope) => resolve(`var(${name})`, mode, scope);

const checks = [];
for (const mode of MODES) {
  const pair = (fg, bg, min, scope, label) =>
    checks.push({ mode, label: label ?? `${fg} on ${bg}`, min, ratio: wcagContrast(token(fg, mode, scope), token(bg, mode, scope)) });

  pair('--color-fg', '--color-bg', 4.5);
  pair('--color-fg-muted', '--color-bg', 4.5);
  pair('--color-fg', '--color-surface', 4.5);
  pair('--color-fg-muted', '--color-surface', 4.5);
  pair('--color-rule-strong', '--color-bg', 3);
  pair('--color-focus', '--color-bg', 3);
  pair('--color-focus', '--color-surface', 3);
  pair('--color-on-band', '--color-band', 4.5);
  pair('--color-on-band-muted', '--color-band', 4.5);
  for (const domain of DOMAINS) {
    const scope = domainScopes.get(domain);
    pair('--color-accent-text', '--color-bg', 4.5, scope, `${domain}: accent-text on bg`);
    pair('--color-accent-text', '--color-surface', 4.5, scope, `${domain}: accent-text on surface`);
    pair('--color-accent', '--color-bg', 3, scope, `${domain}: accent on bg`);
  }
}

let failed = 0;
for (const { mode, label, min, ratio } of checks) {
  const ok = ratio >= min;
  if (!ok) failed += 1;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${mode.padEnd(5)}  ${ratio.toFixed(2).padStart(5)} ≥ ${min}  ${label}`);
}

if (failed > 0) {
  console.error(`\ncheck-contrast: ${failed} pair(s) below WCAG 2.1 AA`);
  process.exit(1);
}
console.log(`\ncheck-contrast: OK (${checks.length} pairs, both modes)`);
