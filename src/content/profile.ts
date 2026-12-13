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
    // Chad's wording, 2026-12-13: one per domain, each read after "I'm a"
    // in the hub's typed line.
    intents: [
      { label: 'Civil Engineer', domain: 'engineering' },
      { label: 'University Professor', domain: 'teaching' },
      { label: 'Research Collaborator', domain: 'research' },
      { label: 'Cybersecurity Analyst', domain: 'security' },
      { label: 'Web Developer', domain: 'development' },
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
