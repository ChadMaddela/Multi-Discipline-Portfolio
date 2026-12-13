/**
 * Guards on the four CVs (src/lib/cv.ts): the CV model they share
 * (src/lib/cv-model.ts), the built pages dist/cv/<slug>/, their PDFs and
 * DOCX files, and the hub cards that offer them. Like the domain-page
 * guards, the CVs may only restate the content layer.
 *
 * The mobile number (D2) is never in the repo: the build reads it from
 * CV_PHONE. These tests run against whatever the build was given, so the
 * same CV_PHONE must be set (or unset) for `npm run build` and `npm test`,
 * as `npm run verify` does.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { credentials } from '../src/content/credentials.ts';
import { education } from '../src/content/education.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { CV_FOR_DOMAIN, CV_SLUGS, CV_SPECS, cvDocumentTitle, cvFileName, selectCvRoles, type CvSlug } from '../src/lib/cv.ts';
import { buildCvModel, type CvModel } from '../src/lib/cv-model.ts';
import { loadCvSources } from '../src/lib/cv-sources.ts';
import { DOMAIN_SLUGS, type DomainSlug } from '../src/lib/domains.ts';
import { docxText } from '../scripts/lib/docx.mjs';
import { readPdf } from '../scripts/lib/pdf.mjs';
import { readZip } from '../scripts/lib/zip.mjs';
import { assertSharedGuards, decode, dist, h1s, loadPage, skip } from './dist-helpers.ts';

const owner = profile[0];
assert.ok(owner);
const route = (slug: CvSlug) => `cv/${slug}`;
const pdfName = (slug: CvSlug) => cvFileName(slug, owner.name.full, 'pdf');
const docxName = (slug: CvSlug) => cvFileName(slug, owner.name.full, 'docx');
const SITE_URL = 'https://chadmaddela.github.io/';
/** What the build was given (see the header); undefined leaves the number out. */
const CV_PHONE = process.env['CV_PHONE']?.trim() || undefined;
/** A made-up number in the CV_PHONE format, for the model tests. */
const FAKE_PHONE = '+63 900 000 0000';
/** The CV's summary lines; undefined where the CV has none (teaching, research). */
const summaries: Partial<Record<CvSlug, readonly string[]>> = owner.cvSummaries ?? {};
const summaryOf = (slug: CvSlug) => summaries[slug];
const modelFor = (slug: CvSlug, phone?: string): CvModel => buildCvModel(slug, loadCvSources({ siteUrl: SITE_URL, phone }));
/** Contact line 2, in order: email, GitHub, LinkedIn, the mobile number (when given), the portfolio. */
const contactLine = (phone: string | undefined) => [
  owner.email,
  'github.com/ChadMaddela',
  'linkedin.com/in/chadmaddela',
  ...(phone ? [phone] : []),
  'Portfolio: chadmaddela.github.io',
];
const readDocx = async (slug: CvSlug) => {
  const file = new URL(`cv/${docxName(slug)}`, dist);
  assert.ok(existsSync(file), `missing ${docxName(slug)}`);
  const buffer = await readFile(file);
  assert.equal(buffer.subarray(0, 4).toString('latin1'), 'PK\x03\x04', 'a ZIP (DOCX) file');
  const parts = readZip(buffer);
  const documentXml = parts.get('word/document.xml')?.toString('utf8');
  assert.ok(documentXml, 'no word/document.xml');
  return { size: buffer.length, parts, text: docxText(documentXml) };
};
const intentLabel = (domain: DomainSlug) =>
  Array.isArray(owner.intents) ? owner.intents.find((intent) => intent.domain === domain)?.label : undefined;
const gatedUrls = projects.flatMap((p) =>
  Array.isArray(p.links) ? p.links.filter((l) => l.clearance?.status !== 'cleared').map((l) => l.url) : [],
);
const bulletsOf = (domains: readonly DomainSlug[], exclude: readonly string[] = []) =>
  selectCvRoles(experience, domains, exclude).flatMap((role) => (Array.isArray(role.bullets) ? role.bullets : []));
const flat = (text: string) => text.replace(/\s+/g, ' ');

describe('/cv/engineering/ SMDC roles', { skip }, () => {
  it('names Vine Residences as the main project of both SMDC roles', async () => {
    const { main } = await loadPage(route('engineering'));
    const text = decode(main).replace(/\s+/g, ' ');
    assert.equal([...text.matchAll(/Main project: Vine Residences/g)].length, 2);
  });
});

describe('CV content inputs', () => {
  it('lists IT skills only from cleared project stacks and the security facets', () => {
    const known = new Set([
      ...projects.flatMap((p) => (p.clearance?.status === 'cleared' ? (p.stack ?? []) : [])),
      ...experience.flatMap((e) => (e.facets ?? []).flatMap((f) => [...f.terms, ...(f.ownerTerms ?? [])])),
    ]);
    const itLines = (owner.skills ?? []).filter((line) => (line.cvs as readonly string[]).includes('it'));
    assert.ok(itLines.length > 0);
    for (const item of itLines.flatMap((line) => line.items)) assert.ok(known.has(item), `IT skill not in the content layer: ${item}`);
  });

  it('maps every domain to a CV, security and development to the IT CV', () => {
    assert.deepEqual(Object.keys(CV_FOR_DOMAIN).sort(), [...DOMAIN_SLUGS].sort());
    assert.equal(CV_FOR_DOMAIN.security, 'it');
    assert.equal(CV_FOR_DOMAIN.development, 'it');
    assert.equal(pdfName('it'), 'charles-darwin-maddela-it-cv.pdf');
    assert.equal(docxName('engineering'), 'charles-darwin-maddela-engineering-cv.docx');
    assert.equal(cvDocumentTitle('it', owner.name.full), 'Charles Darwin C. Maddela – IT CV');
  });

  it('has a summary of at most 350 characters on the industry CVs only (Harvard: none on teaching and research)', () => {
    for (const slug of CV_SLUGS) {
      const lines = summaryOf(slug);
      if (CV_SPECS[slug].sections.includes('summary')) assert.ok(lines && lines.join(' ').length <= 350, slug);
      else assert.equal(lines, undefined, slug);
    }
    assert.deepEqual(
      CV_SLUGS.filter((slug) => CV_SPECS[slug].sections.includes('summary')),
      ['engineering', 'it'],
    );
  });
});

describe('CV model (one source for the page, PDF and DOCX)', () => {
  for (const slug of CV_SLUGS) {
    it(`${slug}: location, then email · GitHub · LinkedIn · Portfolio, with no number when CV_PHONE is unset`, () => {
      const model = modelFor(slug, undefined);
      assert.equal(model.location, owner.city);
      assert.deepEqual(model.contact.map((span) => span.text), contactLine(undefined));
      assert.equal(model.contact.at(-1)?.href, SITE_URL);
      assert.ok(model.contact.every((span) => !/\d{3}/.test(span.text)), 'no number in the contact line');
      assert.deepEqual(modelFor(slug, '  ').contact.map((span) => span.text), contactLine(undefined), 'blank CV_PHONE counts as unset');
    });

    it(`${slug}: puts the CV_PHONE number after LinkedIn, as text (no tel: link)`, () => {
      const model = modelFor(slug, FAKE_PHONE);
      assert.deepEqual(model.contact.map((span) => span.text), contactLine(FAKE_PHONE));
      assert.equal(model.contact[3]?.href, undefined);
    });

    it(`${slug}: opens with the summary (one paragraph per line) where it has one, and its document title`, () => {
      const model = modelFor(slug);
      assert.equal(model.title, cvDocumentTitle(slug, owner.name.full));
      const lines = summaryOf(slug);
      if (lines) {
        assert.equal(model.sections[0]?.id, 'summary');
        assert.deepEqual(model.sections[0]?.blocks, lines.map((text) => ({ kind: 'text', text })));
      } else {
        assert.ok(model.sections.every((section) => section.id !== 'summary'));
      }
    });
  }

  it('stores no high school', () => {
    for (const entry of education) assert.doesNotMatch(`${entry.degree} ${entry.institution}`, /high school/i);
  });
});

for (const slug of CV_SLUGS) {
  const spec = CV_SPECS[slug];

  describe(`/cv/${slug}/`, { skip }, () => {
    it('is titled "<full name> – <field> CV" (also the PDF title)', async () => {
      const { html } = await loadPage(route(slug));
      const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1];
      assert.equal(decode(title ?? ''), cvDocumentTitle(slug, owner.name.full));
    });

    it('is the CV page: noindex, the full name (Engr. only on engineering and teaching), the hub title line', async () => {
      const { html, main } = await loadPage(route(slug));
      assert.match(html, /<meta name="robots" content="noindex, follow"/);
      assert.equal([...html.matchAll(/<header\b/g)].length, 1, 'only the CV header, no site header');
      assert.match(html, /<header class="cv-header"/);
      const name = `${spec.formal ? `${owner.name.honorific} ` : ''}${owner.name.full}`;
      assert.deepEqual(h1s(html), [name]);
      const headline = spec.domains.map(intentLabel).join(' · ');
      assert.ok(decode(main).includes(headline), `title line "${headline}"`);
    });

    it('has its sections in order', async () => {
      const { main } = await loadPage(route(slug));
      const ids = [...main.matchAll(/data-cv-section="([^"]+)"/g)].map((m) => m[1]);
      assert.deepEqual(ids, [...spec.sections]);
    });

    it('passes the shared guards: no todo, no work address, no phone link, no gated link, no images', async () => {
      const { html, main } = await loadPage(route(slug));
      assertSharedGuards(html);
      for (const url of gatedUrls) assert.ok(!html.includes(url), `gated link: ${url}`);
      assert.doesNotMatch(main, /<img\b|<picture\b|<video\b/);
    });

    it('shows the contact block: the city, then email · GitHub · LinkedIn · (number) · Portfolio', async () => {
      const { html, main } = await loadPage(route(slug));
      const location = /<p class="cv-location"[^>]*>([\s\S]*?)<\/p>/.exec(main)?.[1];
      assert.equal(decode(location ?? '').trim(), owner.city);
      const list = /<ul class="cv-contact"[^>]*>([\s\S]*?)<\/ul>/.exec(main)?.[1] ?? '';
      const items = [...list.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => decode(m[1] ?? '').trim());
      assert.deepEqual(items, contactLine(CV_PHONE));
      for (const social of owner.socials) assert.match(html, new RegExp(`href="${social.url}"`));
      assert.match(list, /href="https:\/\/chadmaddela\.github\.io\/"/);
    });

    it('shows the summary under the contact block (engineering and IT only)', async () => {
      const { main } = await loadPage(route(slug));
      const section = /<section[^>]*data-cv-section="summary"[\s\S]*?<\/section>/.exec(main)?.[0];
      const lines = summaryOf(slug);
      if (!lines) return assert.equal(section, undefined);
      const paragraphs = [...(section ?? '').matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => flat(decode(m[1] ?? '')).trim());
      assert.deepEqual(paragraphs, lines);
    });

    it('links the PDF and the Word file from the toolbar', async () => {
      const { html } = await loadPage(route(slug));
      assert.match(html, new RegExp(`href="/cv/${pdfName(slug)}"[^>]*download`));
      assert.match(html, new RegExp(`href="/cv/${docxName(slug)}"[^>]*download="${docxName(slug)}"[^>]*>Word \\(\\.docx\\)<`));
    });

    it('hides the PRC board rating and the license validity, and shows the license number', async () => {
      const { text } = await loadPage(route(slug));
      const prc = credentials.find((c) => c.id === 'prc-civil-engineer');
      assert.ok(prc && 'rating' in prc);
      assert.ok(!text.includes(String(prc.rating)));
      assert.doesNotMatch(text, /Oct 2027|2027-10-24|valid until/i);
      if (spec.sections.includes('licensure')) assert.ok(text.includes(`PRC License No. ${prc.licenseNo}`));
    });

    it('renders only the bullets of its full roles, verbatim and in order', async () => {
      const { main } = await loadPage(route(slug));
      const rendered = [...main.matchAll(/<li data-bullet[^>]*>([\s\S]*?)<\/li>/g)].map((m) => decode(m[1] ?? ''));
      const expected = {
        engineering: bulletsOf(['engineering']),
        teaching: bulletsOf(['teaching']),
        research: bulletsOf(['research']),
        it: [
          ...bulletsOf(['security']),
          ...bulletsOf(['development'], selectCvRoles(experience, ['security']).map((role) => role.id)),
        ],
      }[slug];
      assert.deepEqual(rendered, expected);
    });

    it('shows the location of every role and school it lists in full', async () => {
      const { main } = await loadPage(route(slug));
      const text = decode(main);
      for (const entry of education) if (entry.location) assert.ok(text.includes(entry.location));
      const full = selectCvRoles(experience, spec.domains);
      assert.ok(full.length > 0);
      for (const role of full) if (role.location) assert.ok(text.includes(role.location), `${role.id} location`);
      assert.doesNotMatch(text, /high school/i);
    });

    it('sets the owner’s author name in bold exactly once per publication', async () => {
      const { main } = await loadPage(route(slug));
      const items = [...main.matchAll(/<li data-publication[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1] ?? '');
      const expected = spec.sections.includes('publications')
        ? research.flatMap((r) => (r.listable.status === 'cleared' && Array.isArray(r.publications) ? r.publications : []))
        : [];
      assert.equal(items.length, expected.length);
      for (const item of items) {
        const bold = [...item.matchAll(/<strong>([\s\S]*?)<\/strong>/g)].map((m) => decode(m[1] ?? ''));
        assert.deepEqual(bold, [owner.authorName]);
      }
    });

    it('never calls a Skillsoft course a certification', async () => {
      const { main } = await loadPage(route(slug));
      const rows = [...main.matchAll(/<li data-issuer="Skillsoft"[^>]*>([\s\S]*?)<\/li>/g)].map((m) => decode(m[1] ?? ''));
      if (slug === 'it') {
        assert.ok(rows.length > 0, 'no Skillsoft rows on the IT CV');
        assert.doesNotMatch(decode(main), /Certified|Certification/);
      }
      for (const row of rows) assert.doesNotMatch(row, /Certified|Certification/);
    });

    it('lists only cleared projects and cleared links (IT)', async () => {
      if (slug !== 'it') return;
      const { main } = await loadPage(route(slug));
      const text = decode(main);
      for (const project of projects.filter((p) => p.domains.includes('development'))) {
        const shown = text.includes(project.shortTitle);
        assert.equal(shown, project.clearance?.status === 'cleared', project.id);
      }
      const external = [...main.matchAll(/href="(https:[^"]+)"/g)].map((m) => m[1]);
      for (const url of external) assert.ok(!gatedUrls.includes(url ?? ''), `gated: ${url}`);
    });

    it('lists the courses with their codes (teaching)', async () => {
      if (slug !== 'teaching') return;
      const { main } = await loadPage(route(slug));
      const rendered = [...main.matchAll(/<li data-course[^>]*>([\s\S]*?)<\/li>/g)].map((m) => decode(m[1] ?? ''));
      assert.deepEqual(
        rendered,
        teaching.map((course) => ('codes' in course ? `${course.codes.join(' / ')}: ${course.course}` : course.course)),
      );
      assert.ok(decode(main).includes('AY 2025–2026'));
      assert.doesNotMatch(decode(main), /PHYSENG/);
    });

    it('ends with languages and references', async () => {
      const { main } = await loadPage(route(slug));
      const text = flat(decode(main));
      assert.ok(owner.languages && text.includes(owner.languages.join(', ')));
      assert.ok(owner.references && text.includes(owner.references));
      assert.equal(spec.sections.at(-1), 'additional');
    });

    // Chad, 2026-12-13: three pages accepted for engineering and IT (summary and spacing).
    const maxPages = slug === 'engineering' || slug === 'it' ? 3 : 2;
    it(`has a text PDF of at most ${maxPages} pages`, async () => {
      const file = new URL(`cv/${pdfName(slug)}`, dist);
      assert.ok(existsSync(file), `missing ${pdfName(slug)}`);
      const pdf = readPdf(await readFile(file));
      assert.ok(pdf.pages >= 1 && pdf.pages <= maxPages, `${pdf.pages} pages`);
      assert.equal(pdf.images, false);
      const text = flat(pdf.text);
      assert.ok(text.includes(owner.name.full));
      assert.ok(text.includes(owner.email));
      assert.ok(text.includes('Portfolio: chadmaddela.github.io'));
      if (CV_PHONE) assert.ok(text.replace(/\D/g, '').includes(CV_PHONE.replace(/\D/g, '')), 'the CV_PHONE number');
      assert.ok(pdf.fonts.length > 0 && pdf.fonts.every((font) => font.subtype !== 'Type3'), 'fonts embedded as real fonts, not Type 3 outlines');
      for (const url of gatedUrls) assert.ok(!pdf.uris.includes(url), `gated link in PDF: ${url}`);
    });

    it('has a Word file with the same content: header, contact line, summary, every bullet in order', async () => {
      const { parts, text } = await readDocx(slug);
      const model = modelFor(slug, CV_PHONE);
      const lines = text.split('\n');
      assert.equal(lines[0], model.name);
      assert.ok(lines.includes(owner.city ?? '(none)'), 'line 1: the city');
      assert.ok(lines.includes(contactLine(CV_PHONE).join(' · ')), 'line 2: the contact line');
      for (const line of summaryOf(slug) ?? []) assert.ok(lines.includes(line), `summary line: ${line.slice(0, 50)}`);
      const bullets = model.sections.flatMap((section) =>
        section.blocks.flatMap((block) => (block.kind === 'entry' && block.bullets ? block.bullets.items : [])),
      );
      let from = 0;
      for (const bullet of bullets) {
        const at = lines.indexOf(bullet, from);
        assert.ok(at >= from, `bullet missing or out of order: ${bullet.slice(0, 50)}`);
        from = at + 1;
      }
      const all = [...parts.values()].map((part) => part.toString('utf8')).join('\n');
      assert.match(all, new RegExp(`<dc:title>${model.title}</dc:title>`));
      assert.doesNotMatch(all, /accenture\.com|\btel:|<w:tbl\b|<w:txbxContent\b|<w:cols\b/i);
      for (const url of gatedUrls) assert.ok(!all.includes(url), `gated link in DOCX: ${url}`);
    });
  });
}

describe('hub CV links', { skip }, () => {
  it('gives each domain card Preview and PDF links to its CV, outside the card link', async () => {
    const html = await readFile(new URL('index.html', dist), 'utf8');
    for (const domain of DOMAIN_SLUGS) {
      const card = new RegExp(`<li[^>]*data-domain-card="${domain}"[\\s\\S]*?</li>`).exec(html)?.[0];
      assert.ok(card, `no card for ${domain}`);
      const cv = CV_FOR_DOMAIN[domain];
      const links = [...card.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
      assert.deepEqual(links, [`/${domain}/`, `/cv/${cv}/`, `/cv/${pdfName(cv)}`]);
      // No link nested in another: each <a> closes before the next opens.
      assert.doesNotMatch(card, /<a\b(?:(?!<\/a>)[\s\S])*<a\b/);
      assert.match(card, new RegExp(`download="${pdfName(cv)}"`));
      assert.ok(decode(card).includes(CV_SPECS[cv].label));
    }
  });

  it('never shows the CV_PHONE number on the site pages', async () => {
    if (!CV_PHONE) return;
    const pattern = new RegExp(CV_PHONE.replace(/\D/g, '').slice(-10).split('').join('[\\s().-]{0,2}'));
    for (const page of ['index.html', ...DOMAIN_SLUGS.map((domain) => `${domain}/index.html`)]) {
      assert.doesNotMatch(await readFile(new URL(page, dist), 'utf8'), pattern, page);
    }
  });
});
