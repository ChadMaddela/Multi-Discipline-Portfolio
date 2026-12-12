import { z } from 'astro/zod';
import { Clearance, DomainList, maybe, uniqueBy } from './primitives.ts';

export const TeachingMaterial = z
  .object({
    title: z.string().trim().min(1),
    href: z.string().trim().min(1),
    clearance: Clearance,
  })
  .strict();

export const Teaching = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    course: z.string().trim().min(1),
    institution: z.string().trim().min(1),
    unit: z.string().trim().min(1),
    learners: z.string().trim().min(1),
    experienceRef: z.string().trim().min(1),
    materials: maybe(z.array(TeachingMaterial)),
    domains: DomainList,
  })
  .strict();

export const TeachingCollection = z
  .array(Teaching)
  .min(1)
  .superRefine(uniqueBy((entry) => entry.id, 'teaching id'));

export type TeachingInput = z.input<typeof Teaching>;
export type TeachingEntry = z.output<typeof Teaching>;
