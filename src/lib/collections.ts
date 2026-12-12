/**
 * Typed accessors over the content layer. Components read content through
 * these, never from src/content/*.ts directly (the loader is what validates).
 */
import { getCollection, getEntry } from 'astro:content';
import { selectFeatured } from './featured.ts';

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
