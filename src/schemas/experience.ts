import { z } from 'astro/zod';
import { isTodo } from '../lib/todo.ts';
import {
  DomainList,
  PartialDate,
  Period,
  maybe,
  uniqueBy,
} from './primitives.ts';

export const EmploymentType = z.enum([
  'full-time',
  'part-time',
  'trainee',
  'contract',
]);

export const DateSource = z
  .object({
    source: z.enum(['CV', 'PDS', 'LinkedIn']),
    /** Verbatim from the source document, kept for reconciliation. */
    value: z.string().trim().min(1),
  })
  .strict();

/**
 * A row of a role's at-a-glance index (e.g. "Tools: JADX, Frida"). Every term
 * must appear verbatim (case aside) in the bullet it cites, so the index can only restate
 * what a bullet already says, never add to it. `bullet` is 1-based.
 */
export const Facet = z
  .object({
    label: z.string().trim().min(1).max(24),
    bullet: z.number().int().min(1),
    terms: z.array(z.string().trim().min(1)).min(1),
    /**
     * Terms the owner supplied directly, not found in the bullet. Kept apart
     * from `terms` so the bullet check still holds; rendered after them.
     */
    ownerTerms: z.array(z.string().trim().min(1)).min(1).optional(),
  })
  .strict();

export const Experience = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: maybe(z.string().trim().min(1)),
    org: z.string().trim().min(1),
    unit: z.string().trim().min(1).optional(),
    /** City of the role, for the CVs' right-hand column. Omitted until the owner supplies it. */
    location: z.string().trim().min(1).optional(),
    /** Verbatim role wording that is not the title, e.g. "Trainee / Team Member". */
    designation: z.string().trim().min(1).optional(),
    employmentType: EmploymentType.optional(),
    periods: z.array(Period).min(1),
    rangeDisplay: z.enum(['combined', 'separate']).default('combined'),
    /**
     * Ordering hint for entries whose periods are entirely unknown. May itself
     * be a todo; such an entry has no sort key and is left out of any
     * chronological listing until resolved (see src/lib/dates.ts).
     */
    sortAnchor: maybe(PartialDate).optional(),
    dateSources: z.array(DateSource).min(1).optional(),
    domains: DomainList,
    bullets: maybe(z.array(z.string().trim().min(1)).min(1)),
    /** Sites or developments worked on, verbatim from the CV's "Project/s" line. */
    projects: z.array(z.string().trim().min(1)).min(1).optional(),
    /** The owner's main development in this role; one of `projects`. Listed first, marked "Main project". */
    mainProject: z.string().trim().min(1).optional(),
    /** At-a-glance index derived from the bullets (see Facet). */
    facets: z.array(Facet).min(1).optional(),
    /** How the work runs, step by step, in the owner's words. */
    method: maybe(z.array(z.string().trim().min(1)).min(1)).optional(),
    /** What cannot be shown from this role and why, in the owner's words. */
    confidentiality: maybe(z.string().trim().min(1)).optional(),
  })
  .strict()
  .superRefine((entry, ctx) => {
    if (entry.mainProject !== undefined && !entry.projects?.includes(entry.mainProject)) {
      ctx.addIssue({
        code: 'custom',
        path: ['mainProject'],
        message: `mainProject "${entry.mainProject}" is not one of this role's projects`,
      });
    }
    entry.facets?.forEach((facet, index) => {
      const source = isTodo(entry.bullets) ? undefined : entry.bullets[facet.bullet - 1];
      if (source === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['facets', index, 'bullet'],
          message: `Facet "${facet.label}" cites bullet ${facet.bullet}, which does not exist`,
        });
        return;
      }
      facet.terms.forEach((term, termIndex) => {
        if (!source.toLowerCase().includes(term.toLowerCase())) {
          ctx.addIssue({
            code: 'custom',
            path: ['facets', index, 'terms', termIndex],
            message: `"${term}" does not appear in bullet ${facet.bullet}`,
          });
        }
      });
    });
  })
  .superRefine((entry, ctx) => {
    const everyDateUnknown = entry.periods.every(
      (period) => isTodo(period.start) && isTodo(period.end),
    );
    if (everyDateUnknown && entry.sortAnchor === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['sortAnchor'],
        message:
          'Every date is a todo: set sortAnchor (a PartialDate, or todo() to keep the entry out of timelines)',
      });
    }
  });

export const ExperienceCollection = z
  .array(Experience)
  .min(1)
  .superRefine(uniqueBy((entry) => entry.id, 'experience id'));

export type ExperienceInput = z.input<typeof Experience>;
export type ExperienceEntry = z.output<typeof Experience>;
export type FacetEntry = z.output<typeof Facet>;
