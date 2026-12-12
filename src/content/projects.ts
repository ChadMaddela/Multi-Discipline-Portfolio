import type { ProjectInput } from '../schemas/projects.ts';
import { todo } from '../lib/todo.ts';

/**
 * Disclosure gate: RCMED is DPWH government work. Nothing about it renders
 * until `clearance` is `cleared` by the project lead. media/links stay empty
 * or todo until then, and the case study must read well text-only.
 */
export const projects = [
  {
    id: 'rcmed',
    title: 'Road Condition Monitoring and Evaluation Dashboard',
    shortTitle: 'RCMED',
    featured: true,
    domains: ['research', 'development', 'engineering'],
    domainTodos: [
      todo('security tag: name the concrete security work before restoring'),
    ],
    clearance: { status: 'pending' },
    problem:
      'Road maintenance prioritization across the Philippine national road network relied on manual inspection.',
    approach:
      'Camera-captured imagery processed by an AI detection model, mapped against the RBIA kilometer post system (origin: Luneta Park), surfaced through a dashboard with analytics, map, reporting, and admin account management.',
    outcome: todo('RCMED outcome: deployment status, scale, measurable result'),
    stack: [
      'React 18',
      'Context API',
      'React Router',
      'ArcGIS JS SDK',
      'Django REST Framework',
      'JWT',
      'PostgreSQL (Supabase)',
      'AWS',
      'Python (AI/ML model)',
    ],
    media: [],
    links: todo('RCMED links: confirm what may be publicly linked'),
    relatedExperience: 'tup-rcmed-technical-assistant',
  },
] satisfies ProjectInput[];
