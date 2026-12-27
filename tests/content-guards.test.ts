/**
 * Guards on the content itself (not the schema): invariants a reviewer would
 * otherwise have to check by eye.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { domains } from '../src/content/domains.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { INSTITUTION_LOGOS } from '../src/lib/institutions.ts';
import type { ProjectInput } from '../src/schemas/projects.ts';

/** The projects as the schema's input type (the content file's own types are narrower). */
const projectInputs: readonly ProjectInput[] = projects;
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { DOMAIN_SLUGS } from '../src/lib/domains.ts';

const contentDir = new URL('../src/content/', import.meta.url);

describe('content guards', () => {
  it('never contains the work email domain', async () => {
    const files = (await readdir(contentDir)).filter((f) => f.endsWith('.ts'));
    assert.ok(files.length >= 8, 'expected the eight content files');
    for (const file of files) {
      const text = await readFile(new URL(file, contentDir), 'utf8');
      assert.doesNotMatch(text, /accenture\.com/i, `${file} mentions accenture.com`);
    }
  });

  it('has exactly the five domains, matching the enum', () => {
    assert.deepEqual(
      [...domains].sort((a, b) => a.order - b.order).map((d) => d.id),
      [...DOMAIN_SLUGS],
    );
    for (const domain of domains) assert.equal(domain.accent, domain.id);
  });

  it('gives each featured project its own position', () => {
    const orders = projects.flatMap((p) => (p.featuredOrder === undefined ? [] : [p.featuredOrder]));
    assert.equal(new Set(orders).size, orders.length);
  });

  it('gives every software project a stack', () => {
    for (const p of projects.filter((p) => p.domains.includes('development'))) {
      assert.ok(p.stack && p.stack.length > 0, `${p.id} is tagged development but has no stack`);
    }
  });

  it('features RCMED first', () => {
    assert.equal(projects.find((p) => p.featuredOrder === 1)?.id, 'rcmed');
  });

  it('stores no phone number (D2)', () => {
    for (const entry of profile) assert.ok(!('phone' in entry));
  });

  it('withholds the RCMED security tag pending evidence', () => {
    const rcmed = projects.find((p) => p.id === 'rcmed');
    assert.ok(rcmed);
    assert.ok(!(rcmed.domains as readonly string[]).includes('security'));
    assert.ok((rcmed.domainTodos ?? []).length > 0);
  });

  // D6/D12: every image needs its own clearance, and the committed file must
  // carry no metadata (the repo is public: GPS or camera data in git history
  // would be permanent).
  it('names only committed, metadata-free images, each with its own clearance', async () => {
    const owner = profile[0];
    const sources = [
      ...projects.flatMap((p) => p.media.map((m) => ({ src: m.src, cleared: m.clearance?.status === 'cleared' }))),
      ...projectInputs.flatMap((p) => (p.logo ? [{ src: p.logo.src, cleared: true }] : [])),
      ...Object.values(INSTITUTION_LOGOS).map((src) => ({ src, cleared: true })),
      ...(owner?.portrait ? [{ src: owner.portrait.src, cleared: true }] : []),
    ];
    for (const { src, cleared } of sources) {
      const file = fileURLToPath(new URL(`../src/assets/media/${src}`, import.meta.url));
      assert.ok(existsSync(file), `missing src/assets/media/${src}`);
      const meta = await sharp(file).metadata();
      assert.ok(!meta.exif && !meta.xmp && !meta.iptc, `${src}: strip its metadata before committing`);
      assert.ok(cleared, `${src}: not cleared`);
    }
  });

  it('keeps the media folder to images the content names', async () => {
    const owner = profile[0];
    const named = new Set([
      ...projects.flatMap((p) => p.media.map((m) => m.src)),
      ...projectInputs.flatMap((p) => (p.logo ? [p.logo.src] : [])),
      ...Object.values(INSTITUTION_LOGOS),
      ...(owner?.portrait ? [owner.portrait.src] : []),
    ]);
    const files = (await readdir(new URL('../src/assets/media/', import.meta.url), { recursive: true }))
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => /\.(jpg|png|webp)$/.test(f));
    assert.deepEqual(files.sort(), [...named].sort());
  });

  it('keeps the Course Booking links hidden (committed credentials)', () => {
    const booking = projects.find((p) => p.id === 'course-booking');
    assert.ok(booking && Array.isArray(booking.links));
    for (const link of booking.links) assert.equal(link.clearance?.status, 'pending');
  });

  it('resolves cross-collection references', () => {
    const experienceIds = new Set(experience.map((e) => e.id));
    const projectIds = new Set(projects.map((p) => p.id));
    for (const project of projects) {
      if (project.relatedExperience !== undefined) {
        assert.ok(experienceIds.has(project.relatedExperience), `${project.id} → ${project.relatedExperience}`);
      }
    }
    for (const course of teaching) {
      assert.ok(experienceIds.has(course.experienceRef), `${course.id} → ${course.experienceRef}`);
    }
    for (const entry of research) {
      if ('projectRef' in entry && entry.projectRef !== undefined) {
        assert.ok(projectIds.has(entry.projectRef), `${entry.id} → ${entry.projectRef}`);
      }
    }
  });
  // /research bolds the owner's name in each author list; a list without it
  // (or with it twice) would silently lose the highlight.
  it('names the owner exactly once in every author list', () => {
    const name = profile[0]?.authorName;
    assert.ok(name);
    for (const entry of research) {
      if (!Array.isArray(entry.publications)) continue;
      for (const publication of entry.publications) {
        if (!Array.isArray(publication.authors)) continue;
        const authors: readonly string[] = publication.authors;
        const count: number = authors.filter((author) => author === name).length;
        assert.equal(count, 1, publication.title);
      }
    }
  });
});
