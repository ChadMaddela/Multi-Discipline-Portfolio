import { z } from 'astro/zod';
import { CV_SLUGS } from '../lib/cv.ts';
import { DomainSlug, HttpsUrl, maybe } from './primitives.ts';
import { MediaSrc } from './projects.ts';

/** The work address must never appear on the site (spec Section 3). */
const FORBIDDEN_EMAIL = /accenture/i;

export const SocialPlatform = z.enum(['github', 'linkedin']);

export const Profile = z
  .object({
    id: z.literal('profile'),
    name: z
      .object({
        plain: z.string().trim().min(1),
        /** Full legal name, for the CVs. */
        full: z.string().trim().min(1),
        honorific: z.literal('Engr.'),
      })
      .strict(),
    /**
     * The name as it appears in author lists (EDAS, IEEE). /research sets it
     * in bold within each paper's authors; a content guard requires every
     * author list to contain it exactly once.
     */
    authorName: z.string().trim().min(1),
    /** The /about bio, one string per paragraph. Owner-approved copy only. */
    bio: maybe(z.array(z.string().trim().min(1)).min(1)).optional(),
    /** The owner's photo on /about, a file under src/assets/media/. */
    portrait: z.object({ src: MediaSrc, alt: z.string().trim().min(1) }).strict().optional(),
    /** Optional: the owner may choose to have none (omitted, not todo). */
    positioning: maybe(z.string().trim().min(1).max(160)).optional(),
    /**
     * The hub's meta description: search snippets only, never shown on the
     * page. Falls back to `positioning` when omitted.
     */
    searchDescription: z.string().trim().min(1).max(160).optional(),
    /**
     * Meta descriptions for pages with no content-derived one (search
     * snippets and link previews only, never shown on the page).
     */
    pageDescriptions: z
      .object({
        about: z.string().trim().min(1).max(160),
        contact: z.string().trim().min(1).max(160),
        projects: z.string().trim().min(1).max(160),
      })
      .strict()
      .optional(),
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
    /**
     * The /contact form's endpoint: the owner's Apps Script web app
     * (contact-relay/, D11). Until it exists the page offers email links.
     */
    contactEndpoint: maybe(
      HttpsUrl.refine((url) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url), {
        message: 'The contact endpoint is the owner’s Apps Script web app URL (…/exec)',
      }),
    ).optional(),
    location: z.string().trim().min(1),
    /** City for the CVs' contact block; until supplied the CVs show `location`. */
    city: z.string().trim().min(1).optional(),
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
    /**
     * Skill lines for the CVs, each on the CVs it names. A line only restates
     * tools the owner listed (his CV) or that the content layer already
     * names; the content guards check the IT lines against project stacks
     * and security facets.
     */
    skills: z
      .array(
        z
          .object({
            label: z.string().trim().min(1).max(32),
            items: z.array(z.string().trim().min(1)).min(1),
            cvs: z.array(z.enum(CV_SLUGS)).min(1),
          })
          .strict(),
      )
      .min(1)
      .optional(),
    /** Languages spoken, for the CVs. */
    languages: z.array(z.string().trim().min(1)).min(1).optional(),
    /** The references line at the end of each CV ("Available upon request."). */
    references: z.string().trim().min(1).optional(),
    /**
     * One short summary per CV, shown under the contact block: one to three
     * lines (each its own paragraph), 350 characters in all. Optional per
     * CV; a CV without one has no Summary section.
     */
    cvSummaries: z
      .object(
        Object.fromEntries(
          CV_SLUGS.map((slug) => [
            slug,
            z
              .array(z.string().trim().min(1))
              .min(1)
              .max(3)
              .refine((lines) => lines.join(' ').length <= 350, { message: 'A CV summary is at most 350 characters' })
              .optional(),
          ]),
        ) as Record<(typeof CV_SLUGS)[number], z.ZodOptional<z.ZodArray<z.ZodString>>>,
      )
      .strict()
      .optional(),
  })
  .strict();

export const ProfileList = z.array(Profile).length(1);

export type ProfileInput = z.input<typeof Profile>;
export type ProfileEntry = z.output<typeof Profile>;
