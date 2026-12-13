/**
 * Typed accessors over the content layer. Components read content through
 * these, never from src/content/*.ts directly (the loader is what validates).
 */
import { getCollection, getEntry } from 'astro:content';
import { credentials } from '../content/credentials.ts';
import { experience } from '../content/experience.ts';
import { projects } from '../content/projects.ts';
import { research } from '../content/research.ts';
import { teaching } from '../content/teaching.ts';
import type { CredentialGroup, DomainSlug } from './domains.ts';
import { selectFeatured } from './featured.ts';
import { isPublishable } from './publish.ts';
import { isShownRole, selectCredentials, selectExperience, selectProjects, selectTimeline } from './select.ts';

/**
 * Source position of each entry id. getCollection returns entries sorted by
 * id, but the content files are ordered on purpose (courses as taught, a
 * course series in badge order), and "content order" below means that.
 * Only ids are read from the files; the data still comes from the loader.
 */
const SOURCE_ORDER = {
  credentials: credentials.map((entry) => entry.id),
  experience: experience.map((entry) => entry.id),
  projects: projects.map((entry) => entry.id),
  research: research.map((entry) => entry.id),
  teaching: teaching.map((entry) => entry.id),
};

/** Sorts collection entries into the order of their content file. */
function inContentOrder<E extends { id: string }>(entries: E[], collection: keyof typeof SOURCE_ORDER): E[] {
  const ids: readonly string[] = SOURCE_ORDER[collection];
  return entries.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

export async function getProfile() {
  const entry = await getEntry('profile', 'profile');
  if (entry === undefined) throw new Error('profile entry missing');
  return entry.data;
}

/** Domains in hub order. */
export async function getDomains() {
  const entries = await getCollection('domains');
  return entries.map((entry) => entry.data).sort((a, b) => a.order - b.order);
}

/** Hub featured projects (D5), cleared only, in `featuredOrder`. */
export async function getFeaturedProjects() {
  const entries = await getCollection('projects');
  return selectFeatured(entries.map((entry) => entry.data));
}

export async function getDomain(slug: DomainSlug) {
  const entry = await getEntry('domains', slug);
  if (entry === undefined) throw new Error(`domain entry missing: ${slug}`);
  return entry.data;
}

/** Roles tagged with the domain, newest first (see selectExperience). */
export async function getDomainExperience(slug: DomainSlug) {
  const entries = inContentOrder(await getCollection('experience'), 'experience');
  return selectExperience(entries.map((entry) => entry.data), slug);
}

/** The domain's credentials in content order, minus unresolved ones (see selectCredentials). */
export async function getDomainCredentials(slug: DomainSlug) {
  const entries = inContentOrder(await getCollection('credentials'), 'credentials');
  return selectCredentials(entries.map((entry) => entry.data), slug);
}

/** Courses tagged with the domain, in content order. */
export async function getDomainCourses(slug: DomainSlug) {
  const entries = inContentOrder(await getCollection('teaching'), 'teaching');
  return entries.map((entry) => entry.data).filter((entry) => entry.domains.includes(slug));
}

/** Degrees tagged with the domain, newest first. */
export async function getDomainEducation(slug: DomainSlug) {
  const entries = await getCollection('education');
  return entries
    .map((entry) => entry.data)
    .filter((entry) => entry.domains.includes(slug))
    .sort((a, b) => (a.year < b.year ? 1 : a.year > b.year ? -1 : 0));
}

/** Research entries cleared for listing (the `listable` gate), in content order. */
export async function getListedResearch() {
  const entries = inContentOrder(await getCollection('research'), 'research');
  return entries.map((entry) => entry.data).filter((entry) => isPublishable(entry));
}

/**
 * Every project in content order, gated or not. Callers select with
 * selectProjectIndex / filterCounts, which apply the disclosure gate.
 */
export async function getProjectsInContentOrder() {
  const entries = inContentOrder(await getCollection('projects'), 'projects');
  return entries.map((entry) => entry.data);
}

/** One role by id, or undefined when it is not shown anywhere (see isShownRole). */
export async function getShownRole(id: string) {
  const entry = await getEntry('experience', id);
  return entry !== undefined && isShownRole(entry.data) ? entry.data : undefined;
}

/** Cleared projects tagged with the domain, featured first, then content order (see selectProjects). */
export async function getDomainProjects(slug: DomainSlug) {
  const entries = inContentOrder(await getCollection('projects'), 'projects');
  return selectProjects(entries.map((entry) => entry.data), slug);
}

/** Every shown role, newest first, whatever its domains (the /about timeline). */
export async function getTimeline() {
  const entries = inContentOrder(await getCollection('experience'), 'experience');
  return selectTimeline(entries.map((entry) => entry.data));
}

/** Every role in content order, shown or not; the CVs select with selectCvRoles. */
export async function getAllExperience() {
  const entries = inContentOrder(await getCollection('experience'), 'experience');
  return entries.map((entry) => entry.data);
}

/** Every degree, newest first. */
export async function getEducation() {
  const entries = await getCollection('education');
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => (a.year < b.year ? 1 : a.year > b.year ? -1 : 0));
}

/** One credential group (a domain, or 'professional') in content order, minus unresolved ones. */
export async function getCredentialGroup(group: CredentialGroup) {
  const entries = inContentOrder(await getCollection('credentials'), 'credentials');
  return selectCredentials(entries.map((entry) => entry.data), group);
}

/**
 * Everything the CV model reads (src/lib/cv-model.ts), every collection in
 * content order. The build-time inputs (site URL, phone) are the caller's.
 */
export async function getCvContent() {
  const [profile, experience, projects, research, education, credentials, teaching] = await Promise.all([
    getProfile(),
    getAllExperience(),
    getProjectsInContentOrder(),
    getCollection('research').then((entries) => inContentOrder(entries, 'research').map((entry) => entry.data)),
    getEducation(),
    getCollection('credentials').then((entries) => inContentOrder(entries, 'credentials').map((entry) => entry.data)),
    getCollection('teaching').then((entries) => inContentOrder(entries, 'teaching').map((entry) => entry.data)),
  ]);
  return { profile, experience, projects, research, education, credentials, teaching };
}
