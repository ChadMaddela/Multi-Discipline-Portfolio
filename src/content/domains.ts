import type { DomainInput } from '../schemas/domains.ts';
import { todo } from '../lib/todo.ts';

/** Labels and audiences from spec Section 1; short labels from Section 2. */
export const domains = [
  {
    id: 'engineering',
    label: 'Civil engineering',
    shortLabel: 'Engineering',
    order: 1,
    accent: 'engineering',
    description: todo('one-line description of the engineering domain, max 120 chars'),
    audience: 'Firms, project owners',
  },
  {
    id: 'teaching',
    label: 'Teaching',
    shortLabel: 'Teaching',
    order: 2,
    accent: 'teaching',
    description: todo('one-line description of the teaching domain, max 120 chars'),
    audience: 'Dept heads, students',
  },
  {
    id: 'research',
    label: 'Research',
    shortLabel: 'Research',
    order: 3,
    accent: 'research',
    description: todo('one-line description of the research domain, max 120 chars'),
    audience: 'Academic collaborators, grant panels',
  },
  {
    id: 'security',
    label: 'Cybersecurity',
    shortLabel: 'Security',
    order: 4,
    accent: 'security',
    description: todo(
      'one-line description of the security domain, max 120 chars. Also the subtitle on /security. ' +
        'DRAFT for approval (from the Accenture bullets): "Android application security: reverse engineering, deobfuscation and malicious SDK analysis."',
    ),
    audience: 'Security leads, recruiters',
  },
  {
    id: 'development',
    label: 'Web development',
    shortLabel: 'Dev',
    order: 5,
    accent: 'development',
    description: todo('one-line description of the development domain, max 120 chars'),
    audience: 'Clients, eng managers',
  },
] satisfies DomainInput[];
