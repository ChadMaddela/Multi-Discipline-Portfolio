import type { EducationInput } from '../schemas/education.ts';

export const education = [
  {
    id: 'bs-civil-engineering',
    degree: 'B.S. Civil Engineering',
    institution: 'FEU Institute of Technology',
    // Chad's CV (P. Paredes St, Sampaloc, Manila), city level only; years
    // 2012–2017 from the same CV (2026-12-13). High school is left out
    // (Harvard guidance for graduates).
    location: 'Sampaloc, Manila',
    start: '2012',
    year: '2017',
    domains: ['engineering'],
  },
] satisfies EducationInput[];
