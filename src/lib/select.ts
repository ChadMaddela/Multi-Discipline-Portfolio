/**
 * Per-domain selection for the domain routes. Pure functions over plain data
 * (no astro:content), so they run under `node --test`.
 */
import { sortKey, type Dated } from './dates.ts';
import type { CredentialGroup, DomainSlug } from './domains.ts';
import { isPublishable, type ClearanceLike } from './publish.ts';
import { isTodo } from './todo.ts';

interface ExperienceLike extends Dated {
  readonly domains: readonly DomainSlug[];
  readonly title: unknown;
  readonly bullets: unknown;
}

/**
 * Roles tagged with `domain`, newest first. A role is left out while its
 * title or bullets are unknown, or while it has no date to place it by.
 */
export function selectExperience<T extends ExperienceLike>(entries: readonly T[], domain: DomainSlug): T[] {
  return entries
    .flatMap((entry) => {
      const key = sortKey(entry);
      const known = entry.domains.includes(domain) && !isTodo(entry.title) && !isTodo(entry.bullets);
      return known && key !== undefined ? [{ entry, key }] : [];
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

interface ProjectLike {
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

/** Display label for a resolved credential type. */
export const CREDENTIAL_TYPE_LABELS = {
  license: 'License',
  certification: 'Certification',
  module: 'Module',
  course: 'Course',
  training: 'Training',
} as const;
