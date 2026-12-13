#!/usr/bin/env node
/**
 * Writes each CV's downloads next to its page, after `astro build` (npm run
 * build does):
 *
 *   dist/cv/<person>-<slug>-cv.pdf   the built page (dist/cv/<slug>/), printed
 *                                    by headless Chrome
 *   dist/cv/<person>-<slug>-cv.docx  the same CV model (src/lib/cv-model.ts)
 *                                    the page renders, written as Word XML
 *
 * One source of truth: the content layer, through the CV model. The mobile
 * number comes only from CV_PHONE at build time (D2: never in the repo);
 * unset, every format leaves it out.
 *
 * Pages are served from dist/ over a loopback HTTP server for the run, so
 * root-relative stylesheet and font URLs resolve as they do on the host.
 *
 * Chrome: CHROME_PATH, else the default install path on Windows, else
 * `google-chrome` (the GitHub Actions Ubuntu image has it). On CI the
 * sandbox is turned off (it needs user namespaces the runner restricts);
 * the pages printed are our own build output.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { profile } from '../src/content/profile.ts';
import { CV_SLUGS, cvFileName } from '../src/lib/cv.ts';
import { buildCvModel } from '../src/lib/cv-model.ts';
import { loadCvSources } from '../src/lib/cv-sources.ts';
import { writeCvDocx } from './lib/docx.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
/** Same default as astro.config.mjs. */
const BASE = `${(process.env['BASE_PATH'] ?? '/').replace(/\/+$/, '')}/`;
const SITE_URL = new URL(BASE, process.env['SITE_URL'] ?? 'https://chadmaddela.github.io').href;
const CHROME =
  process.env['CHROME_PATH'] ??
  (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : 'google-chrome');

const owner = profile[0];
if (owner === undefined) throw new Error('profile missing');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};

/** dist/ file for a request path under BASE, or undefined. */
const fileFor = (pathname) => {
  if (!pathname.startsWith(BASE)) return undefined;
  const rest = decodeURIComponent(pathname.slice(BASE.length));
  const file = normalize(join(DIST, rest.endsWith('/') || rest === '' ? join(rest, 'index.html') : rest));
  return file.startsWith(DIST + sep) ? file : undefined;
};

const server = createServer(async (request, response) => {
  const file = fileFor(new URL(request.url ?? '/', 'http://localhost').pathname);
  if (file === undefined || !existsSync(file) || !(await stat(file)).isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  response.end(await readFile(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const origin = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;

const run = (args) =>
  new Promise((resolve, reject) => {
    const child = spawn(CHROME, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', (error) => reject(new Error(`could not start Chrome at "${CHROME}" (set CHROME_PATH): ${error.message}`)));
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`Chrome exited ${code}\n${stderr}`))));
  });

const profileDir = await mkdtemp(join(tmpdir(), 'build-cv-'));
const failures = [];
try {
  for (const slug of CV_SLUGS) {
    const page = join(DIST, 'cv', slug, 'index.html');
    if (!existsSync(page)) {
      failures.push(`dist/cv/${slug}/index.html is missing: run astro build first`);
      continue;
    }
    const out = join(DIST, 'cv', cvFileName(slug, owner.name.full, 'pdf'));
    await rm(out, { force: true });
    await run([
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      `--user-data-dir=${profileDir}`,
      ...(process.env['CI'] ? ['--no-sandbox'] : []),
      '--no-pdf-header-footer',
      '--generate-pdf-document-outline',
      // Lets fonts and layout settle before printing.
      '--virtual-time-budget=10000',
      `--print-to-pdf=${out}`,
      `${origin}${BASE}cv/${slug}/`,
    ]);
    if (!existsSync(out)) failures.push(`${out} was not written`);
    else console.log(`build-cv: ${out.slice(ROOT.length).replaceAll('\\', '/')} (${(await stat(out)).size} bytes)`);
  }
} finally {
  server.close();
  await rm(profileDir, { recursive: true, force: true }).catch(() => {});
}

const sources = loadCvSources({ siteUrl: SITE_URL, phone: process.env['CV_PHONE'] });
for (const slug of CV_SLUGS) {
  const out = join(DIST, 'cv', cvFileName(slug, owner.name.full, 'docx'));
  const docx = writeCvDocx(buildCvModel(slug, sources), { author: owner.name.full });
  await writeFile(out, docx);
  console.log(`build-cv: ${out.slice(ROOT.length).replaceAll('\\', '/')} (${docx.length} bytes)`);
}

if (failures.length > 0) {
  console.error(`build-cv: ${failures.length} problem(s)\n${failures.join('\n')}`);
  process.exit(1);
}
