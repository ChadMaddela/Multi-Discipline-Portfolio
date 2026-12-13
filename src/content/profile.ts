import type { ProfileInput } from '../schemas/profile.ts';
import { todo } from '../lib/todo.ts';

export const profile = [
  {
    id: 'profile',
    name: { plain: 'Chad Maddela', honorific: 'Engr.' },
    // As his EDAS author pages list him (see research.ts). D6 quotes
    // "Charles Darwin C. Maddela"; the author lists carry no middle initial.
    authorName: 'Charles Darwin Maddela',
    positioning: todo(
      'positioning line, max 160 chars: Section 1 gives the idea (physical and digital infrastructure) but no approved wording',
    ),
    intents: todo('visitor-intent labels for the hub row, one per domain'),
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
