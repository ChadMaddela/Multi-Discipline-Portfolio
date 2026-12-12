import type { ProfileInput } from '../schemas/profile.ts';
import { todo } from '../lib/todo.ts';

export const profile = [
  {
    id: 'profile',
    name: { plain: 'Chad Maddela', honorific: 'Engr.' },
    positioning: todo(
      'positioning line, max 160 chars: Section 1 gives the idea (physical and digital infrastructure) but no approved wording',
    ),
    intents: todo('visitor-intent labels for the hub row, one per domain'),
    email: 'charlesmaddela@gmail.com',
    // D2: never rendered. Kept for reference only.
    phone: { value: '[redacted]', publish: false },
    location: 'Philippines',
    socials: [
      {
        platform: 'github',
        url: 'https://github.com/ChadMaddela',
        handle: 'ChadMaddela',
      },
      {
        platform: 'gitlab',
        url: 'https://gitlab.com/charlesmaddela',
        handle: 'charlesmaddela',
      },
      {
        platform: 'linkedin',
        url: 'https://linkedin.com/in/chadmaddela',
        handle: 'chadmaddela',
      },
    ],
  },
] satisfies ProfileInput[];
