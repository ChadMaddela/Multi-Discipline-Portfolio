import { z } from 'astro/zod';
import { Clearance, PartialDate, maybe, uniqueBy } from './primitives.ts';

export const ResearchStatus = z.enum(['proposal', 'active', 'completed']);

export const Publication = z
  .object({
    title: z.string().trim().min(1),
    venue: z.string().trim().min(1),
    year: PartialDate,
    /** As recorded in EDAS. Accepted papers render as "Accepted", never as published. */
    status: z.enum(['published', 'accepted']),
    /** Optional: added once IEEE Xplore indexes the paper, to give it a permanent link. */
    doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),
    /** In paper order, as the proceedings list them. */
    authors: maybe(z.array(z.string().trim().min(1)).min(1)),
  })
  .strict();

export const Research = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().trim().min(1),
    role: maybe(z.string().trim().min(1)),
    status: maybe(ResearchStatus),
    description: maybe(z.string().trim().min(1)),
    /** Whether the project may be listed at all. */
    listable: Clearance,
    projectRef: z.string().trim().min(1).optional(),
    publications: maybe(z.array(Publication)),
  })
  .strict();

export const ResearchCollection = z
  .array(Research)
  .min(1)
  .superRefine(uniqueBy((entry) => entry.id, 'research id'));

export type ResearchInput = z.input<typeof Research>;
export type ResearchEntry = z.output<typeof Research>;
export type PublicationEntry = z.output<typeof Publication>;
