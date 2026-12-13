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
    description: todo(
      'DRAFT (Phase 4, awaiting approval; max 120 chars): Licensed civil engineer (PRC): developer-side project management and QA on residential towers and estates.',
    ),
    audience: 'Firms, project owners',
  },
  {
    id: 'teaching',
    label: 'Teaching',
    shortLabel: 'Teaching',
    order: 2,
    accent: 'teaching',
    description: todo(
      'DRAFT (Phase 4, awaiting approval; max 120 chars): Statics, dynamics, mechanics of deformable bodies, physics and STS for engineering and technical students at TUP Manila.',
    ),
    audience: 'Dept heads, students',
  },
  {
    id: 'research',
    label: 'Research',
    shortLabel: 'Research',
    order: 3,
    accent: 'research',
    description: todo(
      'DRAFT (Phase 4, awaiting approval; max 120 chars): IEEE conference papers on AI-based road damage detection and severity classification, from the RCMED project.',
    ),
    audience: 'Academic collaborators, grant panels',
  },
  {
    id: 'security',
    label: 'Cybersecurity',
    shortLabel: 'Security',
    order: 4,
    accent: 'security',
    // Approved by Chad, 2026-12-13.
    description: 'Android application security: reverse engineering, deobfuscation and malicious SDK analysis.',
    audience: 'Security leads, recruiters',
  },
  {
    id: 'development',
    label: 'Web development',
    shortLabel: 'Dev',
    order: 5,
    accent: 'development',
    description: todo(
      'DRAFT (Phase 4, awaiting approval; max 120 chars): Full-stack web applications in React and Django REST, from a road-monitoring dashboard to an adaptive learning tool.',
    ),
    audience: 'Clients, eng managers',
  },
] satisfies DomainInput[];
