/**
 * Per-domain selection for the domain routes. Pure functions over plain data
 * (no astro:content), so they run under `node --test`.
 */
import { sortKey, type Dated } from './dates.ts';
import { DOMAIN_SLUGS, type CredentialGroup, type DomainSlug } from './domains.ts';
import { isPublishable, type ClearanceLike } from './publish.ts';
import { isTodo } from './todo.ts';

interface ExperienceLike extends Dated {
  readonly domains: readonly DomainSlug[];
  readonly title: unknown;
  readonly bullets: unknown;
}

/**
 * Whether a role may be shown anywhere: its title and bullets are known and
 * it has a date to place it by. The domain routes and a case study's related
 * experience use the same rule, so a role is never shown on one and hidden
 * on the other.
 */
export function isShownRole(entry: ExperienceLike): boolean {
  return !isTodo(entry.title) && !isTodo(entry.bullets) && sortKey(entry) !== undefined;
}

/**
 * Roles tagged with `domain`, newest first. A role is left out while its
 * title or bullets are unknown, or while it has no date to place it by.
 */
export function selectExperience<T extends ExperienceLike>(entries: readonly T[], domain: DomainSlug): T[] {
  return entries
    .flatMap((entry) => {
      const key = sortKey(entry);
      const known = entry.domains.includes(domain) && isShownRole(entry);
      return known && key !== undefined ? [{ entry, key }] : [];
    })
    .sort((a, b) => (a.key < b.key ? 1 : a.key > b.key ? -1 : 0))
    .map(({ entry }) => entry);
}

/**
 * Every role that may be shown (see isShownRole), newest first, whatever its
 * domains: the /about timeline.
 */
export function selectTimeline<T extends ExperienceLike>(entries: readonly T[]): T[] {
  return entries
    .flatMap((entry) => {
      const key = sortKey(entry);
      return isShownRole(entry) && key !== undefined ? [{ entry, key }] : [];
    })
    .sort((a, b) => (a.key < b.key ? 1 : a.key > b.key ? -1 : 0))
    .map(({ entry }) => entry);
}

interface CredentialLike {
  readonly group: CredentialGroup;
  readonly unresolved: boolean;
}

/**
 * A domain's credentials, in content order. `unresolved` entries are left
 * out entirely: the sources disagree on what they are, and the title alone
 * would make the claim (spec Section 3, CEH).
 */
export function selectCredentials<T extends CredentialLike>(entries: readonly T[], group: CredentialGroup): T[] {
  return entries.filter((entry) => entry.group === group && !entry.unresolved);
}

export interface ProjectLike {
  readonly domains: readonly DomainSlug[];
  readonly clearance: ClearanceLike;
  readonly featuredOrder?: number | undefined;
}

/** Cleared projects tagged with `domain`: featured ones first, in order, then the rest. */
export function selectProjects<T extends ProjectLike>(entries: readonly T[], domain: DomainSlug): T[] {
  const rank = (p: T) => p.featuredOrder ?? Number.POSITIVE_INFINITY;
  return entries
    .filter((entry) => entry.domains.includes(domain) && isPublishable(entry))
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => rank(a.entry) - rank(b.entry) || a.index - b.index)
    .map(({ entry }) => entry);
}

/** A view of the /projects index: every project, or one domain's. */
export type ProjectFilter = 'all' | DomainSlug;

/** The index's views in pill order: All, then the domains in hub order. */
export const PROJECT_FILTERS: readonly ProjectFilter[] = ['all', ...DOMAIN_SLUGS];

/**
 * Projects listed on one view of /projects.
 *   'all'   every publishable project, in content order (RCMED first)
 *   domain  the same list as that domain's route (see selectProjects)
 * Only `domains` is read: a tag withheld in `domainTodos` never files a
 * project under that domain.
 */
export function selectProjectIndex<T extends ProjectLike>(entries: readonly T[], filter: ProjectFilter): T[] {
  return filter === 'all' ? entries.filter((entry) => isPublishable(entry)) : selectProjects(entries, filter);
}

/** Number of projects on each view of /projects, for the filter pills. */
export function filterCounts(entries: readonly ProjectLike[]): Record<ProjectFilter, number> {
  return Object.fromEntries(
    PROJECT_FILTERS.map((filter) => [filter, selectProjectIndex(entries, filter).length]),
  ) as Record<ProjectFilter, number>;
}

/**
 * Splits a route's projects between the roles shown on it (by
 * `relatedExperience`) and the rest, keeping each list in input order.
 * /engineering lists a role's developments under that role.
 */
export function groupProjectsByRole<P extends { readonly relatedExperience?: string | undefined }>(
  projects: readonly P[],
  roleIds: readonly string[],
): { byRole: Map<string, P[]>; rest: P[] } {
  const byRole = new Map<string, P[]>();
  const rest: P[] = [];
  for (const project of projects) {
    const role = project.relatedExperience;
    if (role !== undefined && roleIds.includes(role)) byRole.set(role, [...(byRole.get(role) ?? []), project]);
    else rest.push(project);
  }
  return { byRole, rest };
}

/**
 * A role's projects with its `mainProject` first. The main project joins the
 * list even when its `relatedExperience` is another role (Vine Residences is
 * the main project of both SMDC roles, related to the QA role).
 */
export function withMainProject<P extends { readonly shortTitle: string }>(
  role: { readonly mainProject?: string | undefined },
  list: readonly P[],
  all: readonly P[],
): P[] {
  const main = role.mainProject && all.find((project) => project.shortTitle === role.mainProject);
  if (!main) return [...list];
  return [main, ...list.filter((project) => project !== main)];
}

/** Display label for a resolved credential type. */
export const CREDENTIAL_TYPE_LABELS = {
  license: 'License',
  certification: 'Certification',
  module: 'Module',
  course: 'Course',
  training: 'Training',
} as const;
