/**
 * The CV data model: one CV (src/lib/cv.ts) resolved from the content layer
 * into header, contact lines and sections of typed blocks. The single source
 * of truth for every CV format:
 *
 *   /cv/<slug>/   src/pages/cv/[slug].astro renders the model as HTML
 *   PDF           scripts/build-cv.mjs prints that page with Chrome
 *   DOCX          scripts/build-cv.mjs writes the same model as Word XML
 *
 * Pure: the caller supplies the content (validated, in content-file order)
 * and the build-time inputs (site URL, the CV_PHONE value). Everything goes
 * through the site's gates: todo() values give nothing, only cleared
 * projects, links and research appear, the PRC rating and validity are not
 * shown, and the work address never appears (the profile schema rejects it).
 * A section with nothing to show is left out.
 */
import { CV_SECTION_HEADINGS, CV_SPECS, cvDocumentTitle, selectCvRoles, toMonth, type CvSectionId, type CvSlug } from './cv.ts';
import { formatPartialDate, formatPeriods } from './dates.ts';
import { isCleared, isPublishable } from './publish.ts';
import { CREDENTIAL_TYPE_LABELS, selectCredentials, selectProjects, withMainProject } from './select.ts';
import { resolved } from './todo.ts';
import type { CredentialEntry } from '../schemas/credentials.ts';
import type { EducationEntry } from '../schemas/education.ts';
import type { ExperienceEntry } from '../schemas/experience.ts';
import type { ProfileEntry } from '../schemas/profile.ts';
import type { ProjectEntry } from '../schemas/projects.ts';
import type { ResearchEntry } from '../schemas/research.ts';
import type { TeachingEntry } from '../schemas/teaching.ts';

/** A run of text; a CV line is a list of them. */
export interface CvSpan {
  readonly text: string;
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly href?: string;
}
export type CvRich = readonly CvSpan[];

/** A Harvard entry: bold heading + right (location), italic subheading + right (dates), then body. */
export interface CvEntryBlock {
  readonly kind: 'entry';
  readonly heading: string;
  readonly headingRight?: string | undefined;
  readonly subheading?: string | undefined;
  readonly subheadingRight?: string | undefined;
  /** Bulleted items: a role's bullets (verbatim) or a list of courses. */
  readonly bullets?: { readonly role: 'bullet' | 'course'; readonly items: readonly string[] } | undefined;
  /** Lines after the bullets (projects, stack, links, a description). */
  readonly lines?: readonly CvRich[] | undefined;
}

/** One-line rows: left text, right date; optionally a list under it. */
export interface CvRowsBlock {
  readonly kind: 'rows';
  /** A clear gap between rows, as between entries (rows of more than one line). */
  readonly spaced?: boolean | undefined;
  readonly rows: readonly {
    readonly left: CvRich;
    readonly right?: string | undefined;
    /** Items set as one run, separated by semicolons. */
    readonly items?: readonly string[] | undefined;
    /** A line under the row ("Courses: …"). */
    readonly note?: CvRich | undefined;
    /** The credential's issuer, for the checks (Skillsoft rows are never "certifications"). */
    readonly issuer?: string | undefined;
  }[];
}

/** Items set as one paragraph, separated by semicolons. */
export interface CvRunBlock {
  readonly kind: 'run';
  readonly items: readonly { readonly text: string; readonly issuer?: string | undefined }[];
}

/** One publication: bold title; italic venue with status and year on the right; authors, the owner in bold. */
export interface CvReference {
  readonly title: string;
  readonly venue: string;
  /** "Published 2025", "Accepted 2026". */
  readonly status: string;
  readonly doi?: string | undefined;
  readonly authors: readonly { readonly name: string; readonly own: boolean }[];
}
/** Publications, published first, then accepted. */
export interface CvReferencesBlock {
  readonly kind: 'references';
  readonly items: readonly CvReference[];
}

/** Label and value pairs (skills; languages and references). */
export interface CvPairsBlock {
  readonly kind: 'pairs';
  /** Two pairs to a line where there is room (languages and references). */
  readonly columns: 1 | 2;
  readonly rows: readonly { readonly label: string; readonly value: string }[];
}

export interface CvTextBlock {
  readonly kind: 'text';
  readonly text: string;
}

export type CvBlock = CvEntryBlock | CvRowsBlock | CvRunBlock | CvReferencesBlock | CvPairsBlock | CvTextBlock;

export interface CvSection {
  readonly id: CvSectionId;
  readonly heading: string;
  readonly blocks: readonly CvBlock[];
}

export interface CvModel {
  readonly slug: CvSlug;
  /** "Charles Darwin C. Maddela – Engineering CV". */
  readonly title: string;
  /** Full name, with "Engr." where the CV's spec is formal. */
  readonly name: string;
  /** The hub labels for the CV's domains ("Cybersecurity Analyst · Web Developer"). */
  readonly headline: string | undefined;
  /** Contact line 1: the city, else the country. */
  readonly location: string;
  /** Contact line 2: email, GitHub, LinkedIn, the mobile number (when given), Portfolio. */
  readonly contact: readonly CvSpan[];
  readonly sections: readonly CvSection[];
  /** Slightly smaller body text (the spec's `compact`), on the page and in the DOCX. */
  readonly compact: boolean;
}

export interface CvSources {
  readonly profile: ProfileEntry;
  /** Every collection in content-file order, as validated by the schemas. */
  readonly experience: readonly ExperienceEntry[];
  readonly projects: readonly ProjectEntry[];
  readonly research: readonly ResearchEntry[];
  readonly education: readonly EducationEntry[];
  readonly credentials: readonly CredentialEntry[];
  readonly teaching: readonly TeachingEntry[];
  /** Absolute URL of the site root (Astro `site` + base). */
  readonly siteUrl: string;
  /**
   * The mobile number, already formatted, from the CV_PHONE environment
   * variable at build time. Never stored in the repo (D2); undefined leaves
   * it out.
   */
  readonly phone?: string | undefined;
}

const STATUS_LABELS = { proposal: 'Proposal', active: 'Active', completed: 'Completed' } as const;

/** "https://github.com/ChadMaddela/" → "github.com/ChadMaddela". */
export const bareUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const month = (value: string) => formatPartialDate(toMonth(value));

function issuedText(credential: CredentialEntry): string | undefined {
  const issued = resolved(credential.issued);
  if (issued === undefined) return undefined;
  if (typeof issued === 'string') return month(issued);
  const start = resolved(issued.start);
  const end = resolved(issued.end);
  return start && end ? `${month(start)} – ${month(end)}` : undefined;
}

function credentialLine(credential: CredentialEntry): string {
  return [credential.title, resolved(credential.issuer), credential.hours === undefined ? undefined : `${credential.hours} hours`]
    .filter(Boolean)
    .join(', ');
}

/** Month range of a group of credentials ("Apr 2026", or "Mar 2026 – Apr 2026"). */
function groupDates(items: readonly CredentialEntry[]): string | undefined {
  const months = [
    ...new Set(
      items.flatMap((item) => {
        const issued = resolved(item.issued);
        return typeof issued === 'string' ? [toMonth(issued)] : [];
      }),
    ),
  ].sort();
  const first = months[0];
  const last = months.at(-1);
  if (first === undefined || last === undefined) return undefined;
  return first === last ? formatPartialDate(first) : `${formatPartialDate(first)} – ${formatPartialDate(last)}`;
}

const credentialRow = (item: CredentialEntry) => ({
  left: [{ text: credentialLine(item) }],
  right: issuedText(item),
  issuer: resolved(item.issuer),
});

/**
 * Development training rows: an issuer's short courses (two or more) as one
 * row, "Zuitt courses", where the first of them stood, the titles (and
 * hours) listed under it; programmes and lone courses keep their own rows
 * (Chad, 2026-12-13).
 */
function developmentRows(items: readonly CredentialEntry[]) {
  const isCourse = (item: CredentialEntry) => resolved(item.credentialType) === 'course' && resolved(item.issuer) !== undefined;
  const coursesBy = (issuer: string | undefined) => items.filter((item) => isCourse(item) && resolved(item.issuer) === issuer);
  const done = new Set<string>();
  return items.flatMap((item) => {
    const issuer = resolved(item.issuer);
    const courses = isCourse(item) ? coursesBy(issuer) : [];
    if (courses.length < 2) return [credentialRow(item)];
    if (done.has(issuer ?? '')) return [];
    done.add(issuer ?? '');
    return [
      {
        left: [{ text: issuer ?? '', bold: true }, { text: ' courses' }],
        right: groupDates(courses),
        items: courses.map((course) => (course.hours === undefined ? course.title : `${course.title} (${course.hours} hours)`)),
        issuer,
      },
    ];
  });
}

export function buildCvModel(slug: CvSlug, sources: CvSources): CvModel {
  const { profile, experience, research: allResearch, education: allEducation, credentials, teaching } = sources;
  const spec = CV_SPECS[slug];
  const publishable = sources.projects.filter((project) => isPublishable(project));

  /* ---- Header ------------------------------------------------------------ */

  const intents = resolved(profile.intents) ?? [];
  const headline =
    spec.domains
      .map((domain) => intents.find((intent) => intent.domain === domain)?.label)
      .filter(Boolean)
      .join(' · ') || undefined;
  const github = profile.socials.find((social) => social.platform === 'github');
  const linkedin = profile.socials.find((social) => social.platform === 'linkedin');
  const phone = sources.phone?.trim() || undefined;
  const contact: CvSpan[] = [
    { text: profile.email, href: `mailto:${profile.email}` },
    ...[github, linkedin].flatMap((social) => (social ? [{ text: bareUrl(social.url), href: social.url }] : [])),
    ...(phone ? [{ text: phone }] : []),
    { text: `Portfolio: ${bareUrl(sources.siteUrl)}`, href: sources.siteUrl },
  ];

  /* ---- Selections -------------------------------------------------------- */

  const group = (name: Parameters<typeof selectCredentials>[1]) => selectCredentials(credentials, name);
  const engineering = group('engineering');
  const security = group('security');
  const development = group('development');
  const professional = group('professional');

  const teachingRoles = selectCvRoles(experience, ['teaching']);
  const researchRoles = selectCvRoles(experience, ['research']);
  const engineeringRoles = selectCvRoles(experience, ['engineering']);
  const securityRoles = selectCvRoles(experience, ['security']);
  const developmentRoles = selectCvRoles(experience, ['development'], securityRoles.map((role) => role.id));
  /** Roles given their own lines elsewhere on this CV; "Other experience" lists the rest. */
  const shownElsewhere = [
    ...(spec.sections.includes('teaching-experience') ? teachingRoles : []),
    ...(spec.sections.includes('research-experience') ? researchRoles : []),
  ].map((role) => role.id);
  const otherRoles = selectCvRoles(experience, 'all', shownElsewhere);

  const courses = teaching.filter((course) => course.domains.includes('teaching'));
  const research = allResearch.filter((entry) => isPublishable(entry));
  const publications = research.flatMap((entry) => resolved(entry.publications) ?? []);
  const education = [...allEducation].sort((a, b) => (a.year < b.year ? 1 : a.year > b.year ? -1 : 0));
  const devProjects = selectProjects(sources.projects, 'development');

  /* ---- Blocks ------------------------------------------------------------ */

  /** A role in full: org and city, title and dates, bullets verbatim, its projects. */
  const roleEntry = (role: ExperienceEntry, withProjects = false): CvEntryBlock => {
    const projects = withProjects
      ? withMainProject(
          role,
          publishable.filter((project) => project.relatedExperience === role.id),
          publishable,
        ).map((project) => project.shortTitle)
      : [];
    // The role's main project, when it is among the listed (cleared) projects.
    const main = role.mainProject !== undefined && projects.includes(role.mainProject) ? role.mainProject : undefined;
    const others = projects.filter((title) => title !== main);
    let projectLine: CvRich | undefined;
    if (main) {
      projectLine = [
        { text: 'Main project:', bold: true },
        { text: ` ${main}` },
        ...(others.length > 0
          ? [{ text: '; ' }, { text: others.length === 1 ? 'other project:' : 'other projects:', bold: true }, { text: ` ${others.join(', ')}` }]
          : []),
      ];
    } else if (projects.length > 0) {
      projectLine = [{ text: projects.length === 1 ? 'Project:' : 'Projects:', bold: true }, { text: ` ${projects.join(', ')}` }];
    }
    const bullets = resolved(role.bullets) ?? [];
    return {
      kind: 'entry',
      heading: [role.org, role.unit].filter(Boolean).join(', '),
      headingRight: role.location,
      subheading: [resolved(role.title), role.designation].filter(Boolean).join(', '),
      subheadingRight: formatPeriods(role),
      bullets: bullets.length > 0 ? { role: 'bullet', items: bullets } : undefined,
      lines: projectLine ? [projectLine] : undefined,
    };
  };

  /** A role on one line: italic title, organisation and city; dates on the right. */
  const roleRow = (role: ExperienceEntry, withUnit: boolean) => ({
    left: [
      { text: resolved(role.title) ?? '', italic: true },
      { text: `, ${[role.org, withUnit ? role.unit : undefined, role.location].filter(Boolean).join(', ')}` },
    ],
    right: formatPeriods(role),
  });

  const build: Record<CvSectionId, () => CvBlock[]> = {
    summary: () => {
      const lines = profile.cvSummaries?.[slug] ?? [];
      return lines.map((text) => ({ kind: 'text', text }));
    },

    licensure: () =>
      engineering
        .filter((credential) => resolved(credential.credentialType) === 'license')
        .map((credential) => {
          const type = resolved(credential.credentialType);
          const issued = resolved(credential.issued);
          return {
            kind: 'entry',
            heading: credential.title,
            headingRight: typeof issued === 'string' ? formatPartialDate(issued.slice(0, 4)) : undefined,
            // "PRC License No. 0161021", as on /engineering. Rating and validity stay hidden.
            subheading: [resolved(credential.issuer), type && `${CREDENTIAL_TYPE_LABELS[type]} No. ${credential.licenseNo}`]
              .filter(Boolean)
              .join(' '),
          };
        }),

    education: () =>
      education.map((entry) => ({
        kind: 'entry',
        heading: entry.institution,
        headingRight: entry.location,
        subheading: entry.degree,
        subheadingRight: entry.start
          ? `${formatPartialDate(entry.start)} – ${formatPartialDate(entry.year)}`
          : formatPartialDate(entry.year),
      })),

    'professional-experience': () => engineeringRoles.map((role) => roleEntry(role, true)),

    'teaching-experience': () => {
      if (spec.domains.includes('teaching')) return teachingRoles.map((role) => roleEntry(role));
      if (teachingRoles.length === 0) return [];
      const names = courses.map((course) => course.course);
      return [
        {
          kind: 'rows',
          rows: teachingRoles.map((role) => ({
            ...roleRow(role, true),
            note: names.length > 0 ? [{ text: 'Courses:', bold: true }, { text: ` ${names.join('; ')}` }] : undefined,
          })),
        },
      ];
    },

    'courses-taught': () =>
      [...new Set(courses.map((course) => `${course.institution}, ${course.unit}`))].map((place) => {
        const inPlace = courses.filter((course) => `${course.institution}, ${course.unit}` === place);
        const years = [...new Set(inPlace.flatMap((course) => course.academicYear ?? []))].join('; ');
        return {
          kind: 'entry',
          heading: place,
          headingRight: years || undefined,
          bullets: {
            role: 'course',
            items: inPlace.map((course) => (course.codes ? `${course.codes.join(' / ')}: ${course.course}` : course.course)),
          },
        };
      }),

    'research-experience': () => researchRoles.map((role) => roleEntry(role)),

    'research-projects': () =>
      research.map((entry) => {
        const status = resolved(entry.status);
        const description = resolved(entry.description);
        return {
          kind: 'entry',
          heading: entry.title,
          headingRight: status && STATUS_LABELS[status],
          subheading: resolved(entry.role),
          lines: description ? [[{ text: description }]] : undefined,
        };
      }),

    publications: () => {
      const items = (['published', 'accepted'] as const).flatMap((status) =>
        publications
          .filter((publication) => publication.status === status)
          .map((publication) => ({
            title: publication.title,
            venue: publication.venue,
            status: `${status === 'published' ? 'Published' : 'Accepted'} ${publication.year}`,
            doi: publication.doi,
            authors: (resolved(publication.authors) ?? []).map((name) => ({ name, own: name === profile.authorName })),
          })),
      );
      return items.length > 0 ? [{ kind: 'references', items }] : [];
    },

    'security-experience': () => securityRoles.map((role) => roleEntry(role)),

    'development-experience': () => developmentRoles.map((role) => roleEntry(role)),

    projects: () =>
      devProjects.map((project) => {
        const links = (resolved(project.links) ?? []).filter((link) => isCleared(link.clearance));
        const lines: CvRich[] = [];
        if (project.summary) lines.push([{ text: project.summary }]);
        if (project.stack) lines.push([{ text: 'Stack:', bold: true }, { text: ` ${project.stack.join(', ')}` }]);
        if (links.length > 0) {
          lines.push(
            links.flatMap((link, index) => [
              { text: `${index > 0 ? '; ' : ''}${link.label}: ` },
              { text: bareUrl(link.url), href: link.url },
            ]),
          );
        }
        return { kind: 'entry', heading: project.shortTitle, headingRight: project.organization, lines };
      }),

    'technical-skills': () => {
      const lines = (profile.skills ?? []).filter((line) => line.cvs.includes(slug));
      return lines.length > 0
        ? [{ kind: 'pairs', columns: 1, rows: lines.map((line) => ({ label: line.label, value: line.items.join(', ') })) }]
        : [];
    },

    training: () => {
      /** Security courses grouped by series ("CEH v13") in content order; a course outside a series stands alone. */
      const groups: { series: string | undefined; items: CredentialEntry[] }[] = [];
      for (const credential of security) {
        const existing = credential.series === undefined ? undefined : groups.find((g) => g.series === credential.series);
        if (existing) existing.items.push(credential);
        else groups.push({ series: credential.series, items: [credential] });
      }
      /** Development training, minus programmes already listed as roles (trainee roles' organisations). */
      const traineeOrgs = experience.filter((role) => role.employmentType === 'trainee').map((role) => role.org);
      const developmentTraining = development.filter((credential) => {
        const issuer = resolved(credential.issuer);
        return issuer === undefined || !traineeOrgs.includes(issuer);
      });
      const rows: CvRowsBlock['rows'][number][] = [
        ...groups.flatMap(({ series, items }) => {
          if (series === undefined) return items.map(credentialRow);
          const issuer = resolved(items[0]?.issuer);
          return [
            {
              left: [{ text: series, bold: true }, { text: issuer ? ` courses, ${issuer}` : ' courses' }],
              right: groupDates(items),
              items: items.map((item) => item.title.slice(`${series}: `.length)),
              issuer,
            },
          ];
        }),
        ...developmentRows(developmentTraining),
      ];
      return rows.length > 0 ? [{ kind: 'rows', spaced: true, rows }] : [];
    },

    certifications: () => {
      const rows = engineering.filter((credential) => resolved(credential.credentialType) !== 'license').map(credentialRow);
      return rows.length > 0 ? [{ kind: 'rows', rows }] : [];
    },

    seminars: () => {
      const items = professional
        .filter((credential) => resolved(credential.credentialType) === 'training')
        .map((item) => {
          const issued = issuedText(item);
          return { text: issued ? `${credentialLine(item)} (${issued})` : credentialLine(item), issuer: resolved(item.issuer) };
        });
      return items.length > 0 ? [{ kind: 'run', items }] : [];
    },

    'other-experience': () => (otherRoles.length > 0 ? [{ kind: 'rows', rows: otherRoles.map((role) => roleRow(role, false)) }] : []),

    additional: () => {
      const rows = [
        { label: 'Languages', value: profile.languages?.join(', ') },
        { label: 'References', value: profile.references },
      ].flatMap((row) => (row.value ? [{ label: row.label, value: row.value }] : []));
      return rows.length > 0 ? [{ kind: 'pairs', columns: 2, rows }] : [];
    },
  };

  const sections = spec.sections
    .map((id) => ({ id, heading: CV_SECTION_HEADINGS[id], blocks: build[id]() }))
    .filter((section) => section.blocks.length > 0);

  return {
    slug,
    title: cvDocumentTitle(slug, profile.name.full),
    name: spec.formal ? `${profile.name.honorific} ${profile.name.full}` : profile.name.full,
    headline,
    location: profile.city ?? profile.location,
    contact,
    sections,
    compact: spec.compact ?? false,
  };
}

/** Plain text of a rich line. */
export const plainText = (rich: CvRich) => rich.map((span) => span.text).join('');
