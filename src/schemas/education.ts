import { z } from 'astro/zod';
import { DomainList, PartialDate, uniqueBy } from './primitives.ts';

export const Education = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    degree: z.string().trim().min(1),
    institution: z.string().trim().min(1),
    /** City of the institution, for the CVs' right-hand column. Omitted until the owner supplies it. */
    location: z.string().trim().min(1).optional(),
    /** Year of graduation. */
    year: PartialDate,
    /** First year of study, when known; the CVs then show "2012 – 2017". */
    start: PartialDate.optional(),
    domains: DomainList,
  })
  .strict();

export const EducationCollection = z
  .array(Education)
  .min(1)
  .superRefine(uniqueBy((entry) => entry.id, 'education id'));

export type EducationInput = z.input<typeof Education>;
export type EducationEntry = z.output<typeof Education>;
