/**
 * Seed data passes every schema; deliberately broken fixtures fail.
 * Runs under `node --test` (native type stripping), no Astro runtime.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { credentials } from '../src/content/credentials.ts';
import { domains } from '../src/content/domains.ts';
import { education } from '../src/content/education.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { todo } from '../src/lib/todo.ts';
import { Credential, CredentialCollection } from '../src/schemas/credentials.ts';
import { DomainCollection } from '../src/schemas/domains.ts';
import { EducationCollection } from '../src/schemas/education.ts';
import { Experience, ExperienceCollection } from '../src/schemas/experience.ts';
import { Period, Todo } from '../src/schemas/primitives.ts';
import { Profile, ProfileList } from '../src/schemas/profile.ts';
import { Project, ProjectCollection } from '../src/schemas/projects.ts';
import { ResearchCollection } from '../src/schemas/research.ts';
import { TeachingCollection } from '../src/schemas/teaching.ts';

function first<T>(items: readonly T[]): T {
  const item = items[0];
  assert.ok(item !== undefined, 'fixture source is empty');
  return item;
}

function assertFails(result: { success: boolean }, why: string) {
  assert.equal(result.success, false, `expected failure: ${why}`);
}

describe('seed data validates', () => {
  const cases = [
    ['profile', ProfileList, profile],
    ['domains', DomainCollection, domains],
    ['experience', ExperienceCollection, experience],
    ['projects', ProjectCollection, projects],
    ['credentials', CredentialCollection, credentials],
    ['education', EducationCollection, education],
    ['teaching', TeachingCollection, teaching],
    ['research', ResearchCollection, research],
  ] as const;

  for (const [name, schema, data] of cases) {
    it(name, () => {
      const result = schema.safeParse(data);
      assert.ok(result.success, result.success ? '' : JSON.stringify(result.error.issues, null, 2));
    });
  }
});

describe('broken fixtures fail', () => {
  const seedExperience = first(experience);
  const seedProject = first(projects);
  const seedProfile = first(profile);
  const license = credentials.find((c) => c.credentialType === 'license');
  assert.ok(license);

  it('experience without org', () => {
    const { org: _removed, ...rest } = seedExperience;
    assertFails(Experience.safeParse(rest), 'org is required');
  });

  it('experience with a misspelt domain', () => {
    assertFails(Experience.safeParse({ ...seedExperience, domains: ['secuirty'] }), 'secuirty');
  });

  it('experience with duplicate domain tags', () => {
    assertFails(Experience.safeParse({ ...seedExperience, domains: ['security', 'security'] }), 'duplicate tag');
  });

  it('experience missing a maybe() field (must be todo, not absent)', () => {
    const { bullets: _removed, ...rest } = seedExperience;
    assertFails(Experience.safeParse(rest), 'bullets is required');
  });

  it('experience whose dates are all todo and no sortAnchor', () => {
    assertFails(
      Experience.safeParse({
        ...seedExperience,
        periods: [{ start: todo('start unknown'), end: todo('end unknown') }],
      }),
      'sortAnchor required',
    );
  });

  it('credential with credentialType "cert"', () => {
    assertFails(Credential.safeParse({ ...license, credentialType: 'cert' }), 'cert is not an enum member');
  });

  it('license without licenseNo', () => {
    const { licenseNo: _removed, ...rest } = license;
    assertFails(Credential.safeParse(rest), 'license requires licenseNo');
  });

  it('period that ends before it starts', () => {
    assertFails(Period.safeParse({ start: '2025-10', end: '2025-01' }), 'end < start');
  });

  it('malformed partial date', () => {
    assertFails(Period.safeParse({ start: '2025-13', end: 'present' }), 'month 13');
  });

  it('todo with an empty note', () => {
    assertFails(Todo.safeParse({ __todo: true, note: '' }), 'note min length');
  });

  it('work email address', () => {
    assertFails(Profile.safeParse({ ...seedProfile, email: 'someone@accenture.com' }), 'accenture');
  });

  it('any phone field (D2)', () => {
    assertFails(Profile.safeParse({ ...seedProfile, phone: 'redacted' }), 'strict object has no phone');
  });

  it('non-https social URL', () => {
    const socials = seedProfile.socials.map((s) => ({ ...s, url: s.url.replace('https:', 'http:') }));
    assertFails(Profile.safeParse({ ...seedProfile, socials }), 'https only');
  });

  it('project id that shadows a domain route', () => {
    assertFails(Project.safeParse({ ...seedProject, id: 'security' }), 'id = domain slug');
  });

  it('a featured project without a summary', () => {
    const { summary: _removed, ...rest } = seedProject;
    assertFails(ProjectCollection.safeParse([{ ...rest, featuredOrder: 1 }]), 'featured needs summary');
  });

  it('two projects sharing a featured position', () => {
    assertFails(
      ProjectCollection.safeParse([
        { ...seedProject, featuredOrder: 1 },
        { ...seedProject, id: 'other', featuredOrder: 1 },
      ]),
      'unique featuredOrder',
    );
  });

  it('cleared clearance without who/when', () => {
    assertFails(Project.safeParse({ ...seedProject, clearance: { status: 'cleared' } }), 'clearedBy/clearedOn');
  });

  it('domains with a duplicated order', () => {
    const broken = domains.map((d) => ({ ...d, order: 1 }));
    assertFails(DomainCollection.safeParse(broken), 'unique order');
  });

  it('only four domains', () => {
    assertFails(DomainCollection.safeParse(domains.slice(0, 4)), 'exactly five');
  });

  it('unknown key (typo) on a strict object', () => {
    assertFails(Experience.safeParse({ ...seedExperience, orgg: 'x' }), 'strict object');
  });

  // The facet index may only restate its bullet (the /security toolchain index).
  it('a facet term that is not in the cited bullet', () => {
    const facets = [{ label: 'Tools', bullet: 6, terms: ['JADX', 'Ghidra'] }];
    assertFails(Experience.safeParse({ ...seedExperience, facets }), 'Ghidra is not in bullet 6');
  });

  it('a facet that cites a bullet that does not exist', () => {
    const facets = [{ label: 'Tools', bullet: 7, terms: ['JADX'] }];
    assertFails(Experience.safeParse({ ...seedExperience, facets }), 'only six bullets');
  });

  it('a facet on an entry whose bullets are still todo', () => {
    const facets = [{ label: 'Tools', bullet: 1, terms: ['JADX'] }];
    assertFails(
      Experience.safeParse({ ...seedExperience, bullets: todo('bullets unknown'), facets }),
      'nothing to cite',
    );
  });
});
