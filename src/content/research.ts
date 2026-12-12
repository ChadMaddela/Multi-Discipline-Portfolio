import type { ResearchInput } from '../schemas/research.ts';
import { todo } from '../lib/todo.ts';

export const research = [
  {
    id: 'rcmed',
    title: 'Road Condition Monitoring and Evaluation Dashboard (RCMED)',
    // From the experience entry for the same project.
    role: 'Technical Assistant II',
    status: todo('RCMED research status (proposal | active | completed)'),
    description: todo('RCMED research description: see projects'),
    // D6: public through its co-authored IEEE publications.
    listable: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
    projectRef: 'rcmed',
    publications: todo(
      'RCMED publications: IEEE papers co-authored as "Charles Darwin C. Maddela". Not found in Crossref/OpenAlex on 2026-12-12; need titles, venues, years and DOIs',
    ),
  },
  {
    id: 'project-rose',
    title: 'Project ROSE',
    role: 'RA4, Research Governance, Ethics & Risk Management, on the RPAG proposal application',
    status: todo('Project ROSE status'),
    description: todo('Project ROSE public description'),
    listable: { status: 'pending' },
    publications: todo('Project ROSE publications, if any'),
  },
] satisfies ResearchInput[];
