import type { ResearchInput } from '../schemas/research.ts';
import { todo } from '../lib/todo.ts';

export const research = [
  {
    id: 'rcmed',
    title: 'Road Condition Monitoring and Evaluation Dashboard (RCMED)',
    // From the experience entry for the same project.
    role: 'Technical Assistant II',
    status: todo('RCMED research status (proposal | active | completed)'),
    description: todo('RCMED research description: see projects; needs disclosure clearance'),
    listable: { status: 'pending' },
    projectRef: 'rcmed',
    publications: todo(
      'publications: titles, venues, years, DOIs if available. The RCMED entry references authored papers and conference manuscripts',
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
