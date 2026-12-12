/**
 * Shared Zod building blocks. Plain Zod only (no `astro:content`), so these
 * run under `node --test` as well as inside Astro's content layer.
 */
import { z } from 'astro/zod';
import { CREDENTIAL_GROUPS, DOMAIN_SLUGS } from '../lib/domains.ts';

export const Todo = z
  .object({
    __todo: z.literal(true),
    note: z.string().trim().min(3),
  })
  .strict();

/**
 * A field whose value may not be known yet. Still *required*: deleting the
 * key fails validation; the author must write `todo('why')` instead.
 */
export function maybe<T extends z.ZodType>(schema: T) {
  return z.union([Todo, schema]);
}

export const DomainSlug = z.enum(DOMAIN_SLUGS);
export const CredentialGroup = z.enum(CREDENTIAL_GROUPS);

/** Domain tag lists: at least one, no duplicates. */
export const DomainList = z
  .array(DomainSlug)
  .min(1)
  .refine((list) => new Set(list).size === list.length, {
    message: 'Domain tags must be unique',
  });

/** YYYY, YYYY-MM or YYYY-MM-DD with real month/day ranges. */
export const PartialDate = z
  .string()
  .regex(/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/, {
    message: 'Expected YYYY, YYYY-MM or YYYY-MM-DD',
  });

export const PeriodEnd = z.union([PartialDate, z.literal('present')]);

/**
 * Partial dates compare lexicographically when padded to the same shape:
 * a bare year sorts before any month in that year, which is the safe reading
 * for start-vs-end checks.
 */
export function comparePartialDates(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export const Period = z
  .object({
    start: maybe(PartialDate),
    end: maybe(PeriodEnd),
  })
  .strict()
  .superRefine((period, ctx) => {
    const { start, end } = period;
    if (typeof start !== 'string' || typeof end !== 'string') return;
    if (end === 'present') return;
    // A coarser end ("2018") is compared against the start's year only.
    const startAtEndPrecision = start.slice(0, end.length);
    if (comparePartialDates(end, startAtEndPrecision) < 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['end'],
        message: `Period ends (${end}) before it starts (${start})`,
      });
    }
  });

export const HttpsUrl = z.url({
  protocol: /^https$/,
  hostname: z.regexes.domain,
});

/**
 * Disclosure gate (spec Section 3). Anything not `cleared` renders nothing.
 * Defaults to `pending`, so omitting the field is the safe choice.
 */
export const Clearance = z
  .discriminatedUnion('status', [
    z
      .object({
        status: z.literal('cleared'),
        clearedBy: z.string().trim().min(2),
        clearedOn: PartialDate,
      })
      .strict(),
    z.object({ status: z.literal('pending') }).strict(),
    z.object({ status: z.literal('denied') }).strict(),
  ])
  .default({ status: 'pending' });

/** Collection-wide uniqueness helper for list schemas. */
export function uniqueBy<T>(
  key: (item: T) => string | number,
  label: string,
) {
  return (items: readonly T[], ctx: z.RefinementCtx) => {
    const seen = new Set<string | number>();
    items.forEach((item, index) => {
      const value = key(item);
      if (seen.has(value)) {
        ctx.addIssue({
          code: 'custom',
          path: [index],
          message: `Duplicate ${label}: ${String(value)}`,
        });
      }
      seen.add(value);
    });
  };
}

export type TodoValue = z.output<typeof Todo>;
export type PartialDateValue = z.output<typeof PartialDate>;
export type PeriodValue = z.output<typeof Period>;
export type ClearanceValue = z.output<typeof Clearance>;
