import type { ProfileInput } from '../schemas/profile.ts';

export const profile = [
  {
    id: 'profile',
    name: { plain: 'Chad Maddela', honorific: 'Engr.' },
    // As his EDAS author pages list him (see research.ts). D6 quotes
    // "Charles Darwin C. Maddela"; the author lists carry no middle initial.
    authorName: 'Charles Darwin Maddela',
    // Approved by Chad, 2026-12-13.
    positioning:
      'Licensed civil engineer, educator and full-stack developer building at the meeting point of infrastructure and software.',
    // Approved by Chad, 2026-12-13. One per domain audience in spec
    // Section 1; each reads after "I'm" in the typed line.
    intents: [
      { label: 'Hiring a civil engineer', domain: 'engineering' },
      { label: 'Hiring an engineering instructor', domain: 'teaching' },
      { label: 'Looking for a research collaborator', domain: 'research' },
      { label: 'Hiring for Android app security', domain: 'security' },
      { label: 'Looking for a full-stack developer', domain: 'development' },
    ],
    email: 'charlesmaddela@gmail.com',
    // D2: no phone number. It is not stored in this repo, and the strict
    // schema rejects a `phone` field.
    location: 'Philippines',
    socials: [
      {
        platform: 'github',
        url: 'https://github.com/ChadMaddela',
        handle: 'ChadMaddela',
      },
      {
        platform: 'linkedin',
        url: 'https://linkedin.com/in/chadmaddela',
        handle: 'chadmaddela',
      },
    ],
  },
] satisfies ProfileInput[];
