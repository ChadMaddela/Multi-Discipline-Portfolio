/**
 * The downloadable CVs (Phase 6). Four Harvard-style CVs share one layout and
 * differ only in section order and emphasis:
 *
 *   engineering  Civil Engineer
 *   teaching     University Instructor
 *   research     Research Collaborator
 *   it           Cybersecurity Analyst · Web Developer (security and
 *                development combined, at the owner's request, 2026-12-13)
 *
 * Each CV is a page at /cv/<slug>/ (src/pages/cv/[slug].astro) and a PDF
 * printed from that page by scripts/build-cv.mjs to /cv/<file>. Pure data and
 * functions, so the build script and the tests can import it too.
 */
import { sortKey, type Dated } from './dates.ts';
import type { DomainSlug } from './domains.ts';
import { isTodo } from './todo.ts';

export const CV_SLUGS = ['engineering', 'teaching', 'research', 'it'] as const;
export type CvSlug = (typeof CV_SLUGS)[number];

/** Section kinds a CV is assembled from; headings are structural copy. */
export const CV_SECTION_HEADINGS = {
  summary: 'Summary',
  licensure: 'Licensure',
  education: 'Education',
  'professional-experience': 'Professional experience',
  'teaching-experience': 'Teaching experience',
  'courses-taught': 'Courses taught',
  'research-experience': 'Research experience',
  'research-projects': 'Research projects',
  publications: 'Publications',
  'security-experience': 'Security experience',
  'development-experience': 'Development experience',
  projects: 'Projects',
  'technical-skills': 'Technical skills',
  training: 'Training and courses',
  certifications: 'Certifications and training',
  seminars: 'Seminars and trainings',
  'other-experience': 'Other experience',
  additional: 'Additional information',
} as const;
export type CvSectionId = keyof typeof CV_SECTION_HEADINGS;

export interface CvSpec {
  readonly slug: CvSlug;
  /** The domains whose hub labels make the title line, and whose roles lead. */
  readonly domains: readonly DomainSlug[];
  /** "Engr." before the name: only where the engineering credential is the point. */
  readonly formal: boolean;
  /** Short name for link text and the page title ("Engineering CV"). */
  readonly label: string;
  readonly sections: readonly CvSectionId[];
  /** Body text slightly smaller (9.5pt), gaps unchanged, to fit two pages (IT; Chad, 2026-12-13). */
  readonly compact?: boolean;
}

export const CV_SPECS: Record<CvSlug, CvSpec> = {
  engineering: {
    slug: 'engineering',
    domains: ['engineering'],
    formal: true,
    label: 'Engineering CV',
    sections: [
      'summary',
      'licensure',
      'education',
      'professional-experience',
      'technical-skills',
      'certifications',
      'seminars',
      'additional',
    ],
  },
  teaching: {
    slug: 'teaching',
    domains: ['teaching'],
    formal: true,
    label: 'Teaching CV',
    sections: [
      'education',
      'licensure',
      'teaching-experience',
      'courses-taught',
      'publications',
      'other-experience',
      'technical-skills',
      'additional',
    ],
  },
  research: {
    slug: 'research',
    domains: ['research'],
    formal: false,
    label: 'Research CV',
    sections: [
      'education',
      'research-experience',
      'research-projects',
      'publications',
      'teaching-experience',
      'licensure',
      'other-experience',
      'additional',
    ],
  },
  it: {
    slug: 'it',
    domains: ['security', 'development'],
    formal: false,
    label: 'IT CV',
    compact: true,
    sections: [
      'summary',
      'security-experience',
      'development-experience',
      'projects',
      'technical-skills',
      'training',
      'education',
      'licensure',
      'additional',
    ],
  },
};

/** The CV each hub domain card offers. Security and development share the IT CV. */
export const CV_FOR_DOMAIN: Record<DomainSlug, CvSlug> = {
  engineering: 'engineering',
  teaching: 'teaching',
  research: 'research',
  security: 'it',
  development: 'it',
};

export type CvFormat = 'pdf' | 'docx';

/**
 * "charles-darwin-maddela-engineering-cv.pdf": the owner's full name without
 * initials ("C."), then the CV and the format (Chad, 2026-12-13).
 */
export function cvFileName(slug: CvSlug, fullName: string, format: CvFormat = 'pdf'): string {
  const person = fullName
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]+/g, ''))
    .filter((word) => word.length > 1)
    .join('-');
  return `${person}-${slug}-cv.${format}`;
}

/** Document title of a CV (page <title>, PDF and DOCX title): "Charles Darwin C. Maddela – IT CV". */
export function cvDocumentTitle(slug: CvSlug, fullName: string): string {
  return `${fullName} – ${CV_SPECS[slug].label}`;
}

interface RoleLike extends Dated {
  readonly id: string;
  readonly domains: readonly DomainSlug[];
  readonly title: unknown;
  readonly bullets: unknown;
}

/**
 * Shown roles (known title, bullets and date) tagged with any of `domains`,
 * newest first, minus the ids in `exclude`. With no domains given, every
 * shown role. The same rule as selectExperience, across several domains.
 */
export function selectCvRoles<T extends RoleLike>(
  entries: readonly T[],
  domains: readonly DomainSlug[] | 'all',
  exclude: readonly string[] = [],
): T[] {
  return entries
    .flatMap((entry) => {
      const key = sortKey(entry);
      const tagged = domains === 'all' || entry.domains.some((domain) => domains.includes(domain));
      const known = !isTodo(entry.title) && !isTodo(entry.bullets) && key !== undefined;
      return tagged && known && !exclude.includes(entry.id) ? [{ entry, key }] : [];
    })
    .sort((a, b) => (a.key < b.key ? 1 : a.key > b.key ? -1 : 0))
    .map(({ entry }) => entry);
}

/** "2026-04-16" → "2026-04": the CVs date credentials to the month. */
export function toMonth(value: string): string {
  return value.slice(0, 7);
}
