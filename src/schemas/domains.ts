import { z } from 'astro/zod';
import { DOMAIN_SLUGS } from '../lib/domains.ts';
import { DomainSlug, maybe, uniqueBy } from './primitives.ts';

export const Domain = z
  .object({
    id: DomainSlug,
    label: z.string().trim().min(1),
    shortLabel: z.string().trim().min(1).max(16),
    order: z.number().int().min(1).max(DOMAIN_SLUGS.length),
    /** Token key for `[data-domain]` in themes.css, never a colour value. */
    accent: DomainSlug,
    description: maybe(z.string().trim().min(1).max(120)),
    audience: maybe(z.string().trim().min(1)),
  })
  .strict();

export const DomainCollection = z
  .array(Domain)
  .length(DOMAIN_SLUGS.length)
  .superRefine(uniqueBy((domain) => domain.id, 'domain id'))
  .superRefine(uniqueBy((domain) => domain.order, 'domain order'))
  .superRefine(uniqueBy((domain) => domain.accent, 'domain accent'));

export type DomainInput = z.input<typeof Domain>;
export type DomainEntry = z.output<typeof Domain>;
