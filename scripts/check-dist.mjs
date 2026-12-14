#!/usr/bin/env node
/**
 * Post-build gate over dist/. Run after `astro build`.
 *
 * Every HTML page:
 *   - has a CSP <meta>, placed before any <script>
 *   - CSP has no 'unsafe-inline' / 'unsafe-eval'
 *   - every inline <script>/<style> body is hashed in the CSP
 *   - has no style="" attributes
 *   - every internal href (starting with the base path) resolves to a file
 *     or page in dist/, so no link points at a page that was not built
 * Every text file (html/css/js/xml/txt/json/svg/webmanifest):
 *   - no "accenture.com" (work address must never appear)
 *   - no project link URL that is not cleared, on its own and through its
 *     project (Course Booking's repositories, while their gate is pending)
 *   - the phone rule below
 * Every CV PDF (src/lib/cv.ts; printed by scripts/build-cv.mjs):
 *   - exists, and is text: its fonts carry a ToUnicode map, the text reads
 *     back with the owner's name in it, and no image is embedded
 *   - the same string rules on its text and link targets: no work address,
 *     no gated URL, the phone rule
 * Every CV DOCX (written by scripts/build-cv.mjs from the CV model):
 *   - exists, is a ZIP (PK header) with word/document.xml, whose text has the
 *     owner's name
 *   - the same string rules on all its parts (links live in the .rels part)
 * Every image (jpg/png/webp/avif): no EXIF, XMP or IPTC metadata.
 * /.well-known/security.txt: present, Contact is the owner's address,
 * Canonical is its served URL, Expires an RFC 3339 date in the future and at
 * most a year ahead (warns a month before).
 *
 * The phone rule (D2). The number is never stored in this repo: only its
 * SHA-256 fingerprint (the 10 national digits). A file's digits are joined
 * and every 10-digit window is hashed and compared, so separators, +63 or a
 * leading 0 don't hide it.
 *   - Outside dist/cv/ (every other page, sitemap, txt...): never.
 *   - Inside dist/cv/ (the CV pages, PDFs, DOCX): only when the build was
 *     given it in CV_PHONE (a CI secret), i.e. CV_PHONE is the number. With
 *     CV_PHONE unset it must not appear there either.
 *   - When CV_PHONE is set (whatever the number): every CV page, PDF and DOCX
 *     carries it, and it appears nowhere outside dist/cv/.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { CV_SLUGS, cvFileName } from '../src/lib/cv.ts';
import { docxText } from './lib/docx.mjs';
import { readPdf } from './lib/pdf.mjs';
import { readZip } from './lib/zip.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const TEXT = /\.(html|css|js|mjs|xml|txt|json|svg|webmanifest)$/;
/** Same default as astro.config.mjs; CI sets BASE_PATH for another host. */
const BASE = `${(process.env['BASE_PATH'] ?? '/').replace(/\/+$/, '')}/`;
/** Same default as astro.config.mjs; CI sets SITE_URL for another host. */
const SITE = process.env['SITE_URL'] ?? 'https://chadmaddela.github.io';

/**
 * Routes the header already links to that a later phase builds. Reported,
 * not failed, until they exist; once one is built it must be removed from
 * here (the check fails otherwise). Empty since Phase 6 built about and
 * contact.
 */
const PLANNED_PAGES = [];
const plannedSeen = new Set();

const cleared = (entry) => entry.clearance?.status === 'cleared';
/** Link URLs that must not ship: the link or its project is not cleared. */
const GATED_URLS = projects.flatMap((project) =>
  Array.isArray(project.links)
    ? project.links.filter((link) => !cleared(link) || !cleared(project)).map((link) => link.url)
    : [],
);

/**
 * The dist/ file an internal href serves, or undefined when it is outside the
 * base path. Pages end in "/" (trailingSlash: 'always'); a last segment with
 * a dot is a file.
 */
const distFileFor = (path) => {
  if (!path.startsWith(BASE)) return undefined;
  const rest = path.slice(BASE.length);
  const last = rest.split('/').at(-1) ?? '';
  if (last.includes('.')) return join(DIST, rest);
  return join(DIST, rest.endsWith('/') || rest === '' ? rest : `${rest}/`, 'index.html');
};

const FORBIDDEN = [{ id: 'work-email-domain', test: /accenture\.com/i }];

const PHONE_SHA256 = '3fc9566bbdffe3cd58309467a723f40e255fca0b00cfc88ec37bd436b768e681';
const PHONE_DIGITS = 10;

/** True if the file's digits, joined, contain the fingerprinted number. */
const containsPhone = (text) => {
  const digits = text.replace(/\D/g, '');
  for (let i = 0; i + PHONE_DIGITS <= digits.length; i += 1) {
    const window = digits.slice(i, i + PHONE_DIGITS);
    if (createHash('sha256').update(window).digest('hex') === PHONE_SHA256) return true;
  }
  return false;
};

/** The mobile number the build put on the CVs (scripts/build-cv.mjs), if any. */
const CV_PHONE = process.env['CV_PHONE']?.trim() || undefined;
const DAY_MS = 24 * 60 * 60 * 1000;
/** RFC 9116: Expires is at most a year ahead. 366 allows a leap year. */
const SECURITY_TXT_MAX_AHEAD_MS = 366 * DAY_MS;
const SECURITY_TXT_RENEW_WARNING_MS = 30 * DAY_MS;
/** RFC 3339 date-time, which RFC 9116 requires (Date.parse is looser). */
const RFC3339 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/**
 * /.well-known/security.txt (spec Section 6; RFC 9116): Contact is the
 * owner's address, Canonical is where the file is served, Expires is a valid
 * date in the future and at most a year ahead (warns a month before).
 */
function checkSecurityTxt(text, now) {
  const tag = 'dist/.well-known/security.txt  [security-txt]';
  // `name` is always a literal field name here, never user input.
  const field = (name) => new RegExp(`^${name}:\\s*(.+)$`, 'm').exec(text)?.[1]?.trim();
  const problems = [];

  const email = profile[0]?.email;
  const contact = field('Contact');
  if (email === undefined) problems.push(`${tag} the profile has no email to compare Contact with`);
  else if (contact !== `mailto:${email}`) problems.push(`${tag} Contact is not the owner's address: ${contact}`);

  const canonical = new URL(`${BASE}.well-known/security.txt`, SITE).href;
  if (field('Canonical') !== canonical) problems.push(`${tag} Canonical is not ${canonical}`);

  const expiresField = field('Expires') ?? '';
  if (!RFC3339.test(expiresField)) return [...problems, `${tag} Expires is not an RFC 3339 date-time: ${expiresField}`];
  const msLeft = Date.parse(expiresField) - now;
  if (msLeft <= 0) problems.push(`${tag} expired: set a new Expires (at most a year ahead) in public/.well-known/security.txt`);
  else if (msLeft > SECURITY_TXT_MAX_AHEAD_MS) problems.push(`${tag} Expires is more than a year ahead (RFC 9116)`);
  else if (msLeft < SECURITY_TXT_RENEW_WARNING_MS) console.warn('check-dist: security.txt expires within 30 days: renew Expires');
  return problems;
}

/** The owner's number may appear on the CVs only when CV_PHONE is that number. */
const CV_PHONE_IS_OWNERS = CV_PHONE !== undefined && containsPhone(CV_PHONE);
/** CV_PHONE's national digits, in any common formatting (spaces, dashes, dots, brackets). */
const CV_PHONE_PATTERN =
  CV_PHONE === undefined
    ? undefined
    : new RegExp(CV_PHONE.replace(/\D/g, '').slice(-PHONE_DIGITS).split('').join('[\\s().-]{0,2}'));
const hasCvPhone = (text) => CV_PHONE_PATTERN?.test(text) ?? false;

const inCvDir = (rel) => rel.startsWith('dist/cv/');

/** The phone rule (see the header) for one file's text. */
const phoneFailures = (rel, text) => {
  if (inCvDir(rel)) {
    return containsPhone(text) && !CV_PHONE_IS_OWNERS
      ? [`${rel}  [phone] the owner's phone number appears, but the build was not given it in CV_PHONE (D2)`]
      : [];
  }
  return [
    ...(containsPhone(text) ? [`${rel}  [phone] the owner's phone number appears outside the CVs (D2)`] : []),
    ...(hasCvPhone(text) ? [`${rel}  [cv-phone-leak] the CV_PHONE number appears outside the CVs (D2)`] : []),
  ];
};

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

const sha256 = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;
const failures = [];
let pages = 0;
let textFiles = 0;

for await (const file of walk(DIST)) {
  if (!TEXT.test(file)) continue;
  textFiles += 1;
  const rel = relative(ROOT, file).replaceAll('\\', '/');
  const text = await readFile(file, 'utf8');

  for (const rule of FORBIDDEN) {
    const match = rule.test.exec(text);
    if (match) {
      const at = Math.max(0, match.index - 40);
      failures.push(`${rel}  [${rule.id}] …${text.slice(at, match.index + 40).replace(/\s+/g, ' ')}…`);
    }
  }
  failures.push(...phoneFailures(rel, text));
  for (const url of GATED_URLS) {
    if (text.includes(url)) failures.push(`${rel}  [gated-link] link not cleared for publication: ${url}`);
  }

  if (!file.endsWith('.html')) continue;
  pages += 1;

  const meta = /<meta http-equiv="content-security-policy" content="([^"]+)"/i.exec(text);
  if (!meta) {
    failures.push(`${rel}  [csp-missing] no CSP <meta>`);
    continue;
  }
  const csp = meta[1];
  const firstScript = text.search(/<script\b/i);
  if (firstScript !== -1 && firstScript < meta.index) {
    failures.push(`${rel}  [csp-order] a <script> precedes the CSP <meta>, so the policy does not cover it`);
  }
  for (const banned of ["'unsafe-inline'", "'unsafe-eval'"]) {
    if (csp.includes(banned)) failures.push(`${rel}  [csp-unsafe] CSP contains ${banned}`);
  }
  for (const [kind, re] of [
    ['script', /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi],
    ['style', /<style\b[^>]*>([\s\S]*?)<\/style>/gi],
  ]) {
    for (const match of text.matchAll(re)) {
      if (match[1].trim() === '') continue;
      if (!csp.includes(sha256(match[1]))) {
        failures.push(`${rel}  [csp-unhashed-${kind}] inline ${kind} not in CSP: ${match[1].slice(0, 60)}…`);
      }
    }
  }
  if (/<[a-z][^>]*\sstyle=/i.test(text)) failures.push(`${rel}  [style-attribute] inline style attribute`);

  for (const match of text.matchAll(/\shref="(\/(?!\/)[^"]*)"/g)) {
    const path = decodeURI(match[1].replaceAll('&amp;', '&').replace(/[?#].*$/, ''));
    const target = distFileFor(path);
    const planned = PLANNED_PAGES.find((page) => path === `${BASE}${page}`);
    if (planned !== undefined && target !== undefined && !existsSync(target)) {
      plannedSeen.add(planned);
      continue;
    }
    if (target === undefined) failures.push(`${rel}  [internal-link] outside the base path ${BASE}: ${match[1]}`);
    else if (!existsSync(target)) failures.push(`${rel}  [internal-link] no page or file in dist/ for ${match[1]}`);
  }
}

const owner = profile[0];
if (CV_PHONE !== undefined) {
  for (const slug of CV_SLUGS) {
    const rel = `dist/cv/${slug}/index.html`;
    const file = join(ROOT, rel);
    if (existsSync(file) && !hasCvPhone(await readFile(file, 'utf8'))) {
      failures.push(`${rel}  [cv-phone-missing] CV_PHONE is set, but the page does not show it`);
    }
  }
}
let pdfs = 0;
for (const slug of CV_SLUGS) {
  if (owner === undefined) break;
  const rel = `dist/cv/${cvFileName(slug, owner.name.full, 'pdf')}`;
  const file = join(ROOT, rel);
  if (!existsSync(file)) {
    failures.push(`${rel}  [cv-pdf-missing] run \`npm run build\` (it prints the CVs)`);
    continue;
  }
  pdfs += 1;
  const pdf = readPdf(await readFile(file));
  const text = pdf.text.replace(/\s+/g, ' ');
  if (pdf.pages === 0) failures.push(`${rel}  [cv-pdf-pages] no pages`);
  if (pdf.images) failures.push(`${rel}  [cv-pdf-image] embeds an image: the CV must be text`);
  // Descendant CIDFonts carry no ToUnicode; their Type0 parent does.
  const textFonts = pdf.fonts.filter((font) => !/^CIDFontType[02]$/.test(font.subtype ?? ''));
  if (textFonts.length === 0 || textFonts.some((font) => !font.hasToUnicode)) {
    failures.push(`${rel}  [cv-pdf-font] a font has no ToUnicode map, so its text cannot be extracted`);
  }
  if (pdf.fonts.some((font) => font.subtype === 'Type3')) {
    failures.push(`${rel}  [cv-pdf-type3] a font is embedded as Type 3 outlines (variable font?); ATS parsers read these poorly`);
  }
  if (!text.includes(owner.name.full)) failures.push(`${rel}  [cv-pdf-text] no extractable text with the owner's name`);
  const scanned = `${text}\n${pdf.uris.join('\n')}\n${pdf.raw}`;
  for (const rule of FORBIDDEN) {
    if (rule.test.test(scanned)) failures.push(`${rel}  [${rule.id}] found in the PDF`);
  }
  failures.push(...phoneFailures(rel, `${text}\n${pdf.uris.join(' ')}`));
  if (CV_PHONE !== undefined && !text.replace(/\D/g, '').includes(CV_PHONE.replace(/\D/g, '').slice(-PHONE_DIGITS))) {
    failures.push(`${rel}  [cv-phone-missing] CV_PHONE is set, but the PDF does not show it`);
  }
  for (const url of GATED_URLS) {
    if (scanned.includes(url) || pdf.uris.some((uri) => uri.startsWith(url))) {
      failures.push(`${rel}  [gated-link] link not cleared for publication: ${url}`);
    }
  }
}

let docxs = 0;
for (const slug of CV_SLUGS) {
  if (owner === undefined) break;
  const rel = `dist/cv/${cvFileName(slug, owner.name.full, 'docx')}`;
  const file = join(ROOT, rel);
  if (!existsSync(file)) {
    failures.push(`${rel}  [cv-docx-missing] run \`npm run build\` (it writes the CVs)`);
    continue;
  }
  let parts;
  try {
    parts = readZip(await readFile(file));
  } catch (error) {
    failures.push(`${rel}  [cv-docx-zip] not a valid DOCX: ${error.message}`);
    continue;
  }
  const documentXml = parts.get('word/document.xml')?.toString('utf8');
  if (documentXml === undefined) {
    failures.push(`${rel}  [cv-docx-zip] no word/document.xml`);
    continue;
  }
  docxs += 1;
  const text = docxText(documentXml);
  const scanned = [...parts.values()].map((part) => part.toString('utf8')).join('\n');
  if (!text.includes(owner.name.full)) failures.push(`${rel}  [cv-docx-text] no text with the owner's name`);
  for (const rule of FORBIDDEN) {
    if (rule.test.test(scanned)) failures.push(`${rel}  [${rule.id}] found in the DOCX`);
  }
  failures.push(...phoneFailures(rel, scanned));
  if (CV_PHONE !== undefined && !hasCvPhone(text)) {
    failures.push(`${rel}  [cv-phone-missing] CV_PHONE is set, but the DOCX does not show it`);
  }
  for (const url of GATED_URLS) {
    if (scanned.includes(url)) failures.push(`${rel}  [gated-link] link not cleared for publication: ${url}`);
  }
}

if (pages === 0) failures.push('dist/ has no HTML pages: run `npm run build` first');
for (const page of PLANNED_PAGES) {
  if (existsSync(join(DIST, page, 'index.html'))) {
    failures.push(`scripts/check-dist.mjs  [planned-page] ${page} is built now: remove it from PLANNED_PAGES`);
  }
}
if (plannedSeen.size > 0) {
  console.warn(`check-dist: links to planned pages not built yet: ${[...plannedSeen].map((p) => BASE + p).join(', ')}`);
}
if (GATED_URLS.length === 0) console.warn('check-dist: no gated project links to look for');

/*
 * Failing on expiry means the monthly scheduled CI run (verify.yml) flags a
 * stale file even when nothing is pushed.
 */
const SECURITY_TXT = join(DIST, '.well-known', 'security.txt');
if (existsSync(SECURITY_TXT)) {
  failures.push(...checkSecurityTxt(await readFile(SECURITY_TXT, 'utf8'), Date.now()));
} else {
  failures.push('dist/.well-known/security.txt  [security-txt] missing');
}

/*
 * Images: none may carry EXIF, XMP or IPTC (a phone photo's GPS position, the
 * camera, the date). Astro's processing drops them and the committed sources
 * are stripped (content-guards test); this checks what actually ships.
 */
let images = 0;
for await (const file of walk(DIST)) {
  if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) continue;
  images += 1;
  const meta = await sharp(file).metadata();
  const blocks = ['exif', 'xmp', 'iptc'].filter((block) => meta[block]);
  if (blocks.length > 0) failures.push(`${relative(ROOT, file)}  [image-metadata] carries ${blocks.join(', ')}`);
}

if (failures.length > 0) {
  console.error(`check-dist: ${failures.length} problem(s)\n`);
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(
  `check-dist: OK (${pages} pages, ${textFiles} text files, ${pdfs} CV PDFs, ${docxs} CV DOCX, ${images} images without metadata; CSP hashed, internal links resolve, no forbidden strings or gated links; phone ${
    CV_PHONE === undefined ? 'absent (CV_PHONE unset)' : 'on the CVs only (CV_PHONE set)'
  })`,
);
