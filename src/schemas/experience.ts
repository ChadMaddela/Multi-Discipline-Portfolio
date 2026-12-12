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

export const Experience = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: maybe(z.string().trim().min(1)),
    org: z.string().trim().min(1),
    unit: z.string().trim().min(1).optional(),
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
  })
  .strict()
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
