import { z } from 'astro/zod';
import { isDomainSlug } from '../lib/domains.ts';
import {
  Clearance,
  DomainList,
  Todo,
  maybe,
  uniqueBy,
} from './primitives.ts';

const Slug = z
  .string()
  .regex(/^[a-z0-9-]+$/)
  // /projects/[slug] must never shadow a domain route name.
  .refine((value) => !isDomainSlug(value), {
    message: 'Project id must not equal a domain slug',
  });

export const ProjectMedia = z
  .object({
    src: z.string().trim().min(1),
    alt: z.string().trim().min(1),
    clearance: Clearance,
  })
  .strict();

export const ProjectLink = z
  .object({
    label: z.string().trim().min(1),
    url: z.url({ protocol: /^https$/ }),
    clearance: Clearance,
  })
  .strict();

export const Project = z
  .object({
    id: Slug,
    title: z.string().trim().min(1),
    shortTitle: z.string().trim().min(1),
    featured: z.boolean(),
    domains: DomainList,
    /** Domain tags withheld pending evidence, recorded so they are not lost. */
    domainTodos: z.array(Todo).optional(),
    clearance: Clearance,
    problem: maybe(z.string().trim().min(1)),
    approach: maybe(z.string().trim().min(1)),
    outcome: maybe(z.string().trim().min(1)),
    stack: z.array(z.string().trim().min(1)).min(1),
    media: z.array(ProjectMedia),
    links: z.union([Todo, z.array(ProjectLink)]),
    relatedExperience: z.string().trim().min(1).optional(),
  })
  .strict();

export const ProjectCollection = z
  .array(Project)
  .superRefine(uniqueBy((project) => project.id, 'project id'))
  .refine((projects) => projects.filter((p) => p.featured).length <= 1, {
    message: 'At most one project may be featured',
  });

export type ProjectInput = z.input<typeof Project>;
export type ProjectEntry = z.output<typeof Project>;
