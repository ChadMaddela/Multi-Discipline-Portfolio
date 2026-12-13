/**
 * The CV model's content, read outside Astro (scripts/build-cv.mjs writes
 * the DOCX files from it; the tests build models from it). Each collection
 * is parsed with the same schema the Astro content loader applies, so the
 * data, defaults included, is what the /cv/ pages see. Astro pages use
 * src/lib/collections.ts instead.
 */
import { credentials } from '../content/credentials.ts';
import { education } from '../content/education.ts';
import { experience } from '../content/experience.ts';
import { profile } from '../content/profile.ts';
import { projects } from '../content/projects.ts';
import { research } from '../content/research.ts';
import { teaching } from '../content/teaching.ts';
import { CredentialCollection } from '../schemas/credentials.ts';
import { EducationCollection } from '../schemas/education.ts';
import { ExperienceCollection } from '../schemas/experience.ts';
import { ProfileList } from '../schemas/profile.ts';
import { ProjectCollection } from '../schemas/projects.ts';
import { ResearchCollection } from '../schemas/research.ts';
import { TeachingCollection } from '../schemas/teaching.ts';
import type { CvSources } from './cv-model.ts';

export function loadCvSources(options: { siteUrl: string; phone?: string | undefined }): CvSources {
  const [owner] = ProfileList.parse(profile);
  if (owner === undefined) throw new Error('profile missing');
  return {
    profile: owner,
    experience: ExperienceCollection.parse(experience),
    projects: ProjectCollection.parse(projects),
    research: ResearchCollection.parse(research),
    education: EducationCollection.parse(education),
    credentials: CredentialCollection.parse(credentials),
    teaching: TeachingCollection.parse(teaching),
    siteUrl: options.siteUrl,
    phone: options.phone,
  };
}
