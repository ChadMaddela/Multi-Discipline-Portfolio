/**
 * Guards on the content itself (not the schema): invariants a reviewer would
 * otherwise have to check by eye.
 */
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { domains } from '../src/content/domains.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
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

  it('features at most one project', () => {
    assert.ok(projects.filter((p) => p.featured).length <= 1);
  });

  it('keeps the phone number unpublished (D2)', () => {
    for (const entry of profile) assert.equal(entry.phone.publish, false);
  });

  it('withholds the RCMED security tag pending evidence', () => {
    const rcmed = projects.find((p) => p.id === 'rcmed');
    assert.ok(rcmed);
    assert.ok(!(rcmed.domains as readonly string[]).includes('security'));
    assert.ok((rcmed.domainTodos ?? []).length > 0);
  });

  it('keeps RCMED behind the disclosure gate', () => {
    const rcmed = projects.find((p) => p.id === 'rcmed');
    assert.ok(rcmed);
    assert.equal(rcmed.clearance.status, 'pending');
    assert.equal(rcmed.media.length, 0);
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
});
