import type { EducationInput } from '../schemas/education.ts';

export const education = [
  {
    id: 'bs-civil-engineering',
    degree: 'B.S. Civil Engineering',
    institution: 'FEU Institute of Technology',
    year: '2017',
    domains: ['engineering'],
  },
] satisfies EducationInput[];
