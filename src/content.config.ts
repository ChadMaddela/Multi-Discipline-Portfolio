import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

import { credentials } from './content/credentials.ts';
import { domains } from './content/domains.ts';
import { education } from './content/education.ts';
import { experience } from './content/experience.ts';
import { profile } from './content/profile.ts';
import { projects } from './content/projects.ts';
import { research } from './content/research.ts';
import { teaching } from './content/teaching.ts';

import { Credential, CredentialCollection } from './schemas/credentials.ts';
import { Domain, DomainCollection } from './schemas/domains.ts';
import { Education, EducationCollection } from './schemas/education.ts';
import { Experience, ExperienceCollection } from './schemas/experience.ts';
import { Profile, ProfileList } from './schemas/profile.ts';
import { Project, ProjectCollection } from './schemas/projects.ts';
import { Research, ResearchCollection } from './schemas/research.ts';
import { Teaching, TeachingCollection } from './schemas/teaching.ts';

/**
 * Inline loaders. Astro validates every entry against `schema`; before that,
 * the loader validates collection-wide rules (unique ids, unique domain order,
 * at most one featured project) that a per-entry schema cannot see. Either
 * failure stops `astro build`.
 */
function inline<T extends { id: string }>(
  name: string,
  collectionSchema: z.ZodType,
  data: readonly T[],
) {
  return async () => {
    const result = collectionSchema.safeParse(data);
    if (!result.success) {
      throw new Error(
        `[content:${name}] collection validation failed\n${formatIssues(result.error.issues)}`,
      );
    }
    return [...data];
  };
}

type Issue = z.core.$ZodIssue;

/**
 * Like z.prettifyError, but expands `maybe()` unions: a bad value inside
 * maybe(enum) otherwise reports only "Invalid input". Branch issues that are
 * about the todo() shape are dropped as noise.
 */
function formatIssues(issues: readonly Issue[], prefix: PropertyKey[] = []): string {
  return issues
    .flatMap((issue) => {
      const path = [...prefix, ...issue.path];
      if (issue.code === 'invalid_union' && issue.errors.length > 0) {
        const isTodoBranchNoise = (sub: Issue) =>
          sub.path[0] === '__todo' ||
          sub.path[0] === 'note' ||
          (sub.path.length === 0 && sub.code === 'invalid_type' && sub.expected === 'object');
        const branches = issue.errors.filter((branch) => !branch.every(isTodoBranchNoise));
        const chosen = branches.length > 0 ? branches : issue.errors;
        return chosen.map((branch) => formatIssues(branch, path));
      }
      const where = path.map((key) => (typeof key === 'number' ? `[${key}]` : `.${String(key)}`)).join('');
      return [`✖ ${issue.message}\n  → at ${where.replace(/^\./, '')}`];
    })
    .join('\n');
}

export const collections = {
  profile: defineCollection({
    loader: inline('profile', ProfileList, profile),
    schema: Profile,
  }),
  domains: defineCollection({
    loader: inline('domains', DomainCollection, domains),
    schema: Domain,
  }),
  experience: defineCollection({
    loader: inline('experience', ExperienceCollection, experience),
    schema: Experience,
  }),
  projects: defineCollection({
    loader: inline('projects', ProjectCollection, projects),
    schema: Project,
  }),
  credentials: defineCollection({
    loader: inline('credentials', CredentialCollection, credentials),
    schema: Credential,
  }),
  education: defineCollection({
    loader: inline('education', EducationCollection, education),
    schema: Education,
  }),
  teaching: defineCollection({
    loader: inline('teaching', TeachingCollection, teaching),
    schema: Teaching,
  }),
  research: defineCollection({
    loader: inline('research', ResearchCollection, research),
    schema: Research,
  }),
};
