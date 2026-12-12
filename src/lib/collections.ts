/**
 * Typed accessors over the content layer. Components read content through
 * these, never from src/content/*.ts directly (the loader is what validates).
 */
import { getCollection, getEntry } from 'astro:content';
import type { DomainSlug } from './domains.ts';
import { selectFeatured } from './featured.ts';
import { selectCredentials, selectExperience, selectProjects } from './select.ts';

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
  const entries = await getCollection('experience');
  return selectExperience(entries.map((entry) => entry.data), slug);
}

/** The domain's credentials, minus unresolved ones (see selectCredentials). */
export async function getDomainCredentials(slug: DomainSlug) {
  const entries = await getCollection('credentials');
  return selectCredentials(entries.map((entry) => entry.data), slug);
}

/** Cleared projects tagged with the domain (see selectProjects). */
export async function getDomainProjects(slug: DomainSlug) {
  const entries = await getCollection('projects');
  return selectProjects(entries.map((entry) => entry.data), slug);
}
