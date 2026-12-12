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
    /** Position on the hub's featured list (D5). Omit to keep a project off the hub. */
    featuredOrder: z.number().int().min(1).optional(),
    domains: DomainList,
    /** Domain tags withheld pending evidence, recorded so they are not lost. */
    domainTodos: z.array(Todo).optional(),
    clearance: Clearance,
    /** For work done inside an employer's project: the employer and Chad's role there. */
    organization: z.string().trim().min(1).optional(),
    role: z.string().trim().min(1).optional(),
    /** One-line description shown under the title on the hub (D9). Required when featured. */
    summary: z.string().trim().min(1).max(120).optional(),
    /** Why the project exists, e.g. the study or programme it was built for. */
    context: z.string().trim().min(1).optional(),
    problem: maybe(z.string().trim().min(1)),
    approach: maybe(z.string().trim().min(1)),
    outcome: maybe(z.string().trim().min(1)),
    /** Software stack. Built-environment projects have none. */
    stack: z.array(z.string().trim().min(1)).min(1).optional(),
    media: z.array(ProjectMedia),
    links: z.union([Todo, z.array(ProjectLink)]),
    relatedExperience: z.string().trim().min(1).optional(),
  })
  .strict();

export const ProjectCollection = z
  .array(Project)
  .superRefine(uniqueBy((project) => project.id, 'project id'))
  .superRefine((projects, ctx) => {
    const orders = projects.flatMap((p) => (p.featuredOrder === undefined ? [] : [p.featuredOrder]));
    if (new Set(orders).size !== orders.length) {
      ctx.addIssue({ code: 'custom', message: 'featuredOrder must be unique across projects' });
    }
    for (const p of projects) {
      if (p.featuredOrder !== undefined && p.summary === undefined) {
        ctx.addIssue({ code: 'custom', message: `Featured project "${p.id}" needs a summary` });
      }
    }
  });

export type ProjectInput = z.input<typeof Project>;
export type ProjectEntry = z.output<typeof Project>;
