import { z } from 'astro/zod';
import { DomainSlug, HttpsUrl, maybe } from './primitives.ts';

/** The work address must never appear on the site (spec Section 3). */
const FORBIDDEN_EMAIL = /accenture/i;

export const SocialPlatform = z.enum(['github', 'linkedin']);

export const Profile = z
  .object({
    id: z.literal('profile'),
    name: z
      .object({
        plain: z.string().trim().min(1),
        honorific: z.literal('Engr.'),
      })
      .strict(),
    /**
     * The name as it appears in author lists (EDAS, IEEE). /research sets it
     * in bold within each paper's authors; a content guard requires every
     * author list to contain it exactly once.
     */
    authorName: z.string().trim().min(1),
    /** Optional: the owner may choose to have none (omitted, not todo). */
    positioning: maybe(z.string().trim().min(1).max(160)).optional(),
    /** Hub visitor-intent row: "I'm hiring an engineer" → /engineering/. */
    intents: maybe(
      z
        .array(
          z
            .object({ label: z.string().trim().min(1), domain: DomainSlug })
            .strict(),
        )
        .min(1),
    ),
    email: z
      .email()
      .refine((value) => !FORBIDDEN_EMAIL.test(value), {
        message: 'Work (Accenture) address must never be published',
      }),
    location: z.string().trim().min(1),
    socials: z
      .array(
        z
          .object({
            platform: SocialPlatform,
            url: HttpsUrl,
            handle: z.string().trim().min(1),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

export const ProfileList = z.array(Profile).length(1);

export type ProfileInput = z.input<typeof Profile>;
export type ProfileEntry = z.output<typeof Profile>;
