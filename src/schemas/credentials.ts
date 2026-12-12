import { z } from 'astro/zod';
import {
  CredentialGroup,
  PartialDate,
  Period,
  maybe,
  uniqueBy,
} from './primitives.ts';

export const CredentialType = z.enum([
  'license',
  'certification',
  'module',
  'training',
]);

export const Credential = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    /** One credential per entry. */
    title: z.string().trim().min(1),
    credentialType: maybe(CredentialType),
    group: CredentialGroup,
    issuer: maybe(z.string().trim().min(1)),
    issued: maybe(z.union([PartialDate, Period])),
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
