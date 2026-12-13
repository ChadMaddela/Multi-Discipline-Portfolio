import { z } from 'astro/zod';
import {
  CredentialGroup,
  HttpsUrl,
  PartialDate,
  Period,
  maybe,
  uniqueBy,
} from './primitives.ts';

export const CredentialType = z.enum([
  'license',
  'certification',
  'module',
  /** A single course, e.g. a Skillsoft "Course Completion" badge. */
  'course',
  'training',
]);

export const Credential = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    /** One credential per entry. */
    title: z.string().trim().min(1),
    /**
     * The programme a course belongs to, when the title starts with it
     * ("CEH v13: Malware Threats" → "CEH v13"). Lists group by it.
     */
    series: z.string().trim().min(1).optional(),
    /** Public verification page for the badge (issuer-hosted). */
    verifyUrl: HttpsUrl.optional(),
    /**
     * Omitted (not todo) when the owner has confirmed it is not known, e.g. an
     * old self-enrolled course whose issuer he no longer recalls. Renders
     * nothing either way; omission just takes it off the todo report.
     */
    credentialType: maybe(CredentialType).optional(),
    group: CredentialGroup,
    issuer: maybe(z.string().trim().min(1)).optional(),
    issued: maybe(z.union([PartialDate, Period])).optional(),
    hours: z.number().int().positive().optional(),
    licenseNo: z.string().trim().min(1).optional(),
    rating: z.number().min(0).max(100).optional(),
    place: z.string().trim().min(1).optional(),
    validUntil: PartialDate.optional(),
    /** Sources disagree on what this is; must be resolved before publishing. */
    unresolved: z.boolean().default(false),
  })
  .strict()
  .superRefine((entry, ctx) => {
    if (entry.series !== undefined && !entry.title.startsWith(`${entry.series}: `)) {
      ctx.addIssue({
        code: 'custom',
        path: ['series'],
        message: 'series must be the title prefix before ": "',
      });
    }
    if (entry.credentialType === 'license' && entry.licenseNo === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['licenseNo'],
        message: 'A license requires licenseNo',
      });
    }
  });

export const CredentialCollection = z
  .array(Credential)
  .min(1)
  .superRefine(uniqueBy((entry) => entry.id, 'credential id'));

export type CredentialInput = z.input<typeof Credential>;
export type CredentialEntry = z.output<typeof Credential>;
