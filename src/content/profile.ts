import type { ProfileInput } from '../schemas/profile.ts';

export const profile = [
  {
    id: 'profile',
    // `full` is on the CVs (Chad, 2026-12-13), as his own CV gives it.
    name: { plain: 'Chad Maddela', full: 'Charles Darwin C. Maddela', honorific: 'Engr.' },
    // As his EDAS author pages list him (see research.ts). D6 quotes
    // "Charles Darwin C. Maddela"; the author lists carry no middle initial.
    authorName: 'Charles Darwin Maddela',
    // No positioning line: Chad removed it as redundant with the typed
    // intent line (2026-12-13).
    // Chad's wording, 2026-12-13: one per domain, each read after "I'm a"
    // in the hub's typed line.
    intents: [
      { label: 'Civil Engineer', domain: 'engineering' },
      { label: 'University Instructor', domain: 'teaching' },
      { label: 'Research Collaborator', domain: 'research' },
      { label: 'Cybersecurity Analyst', domain: 'security' },
      { label: 'Web Developer', domain: 'development' },
    ],
    email: 'charlesmaddela@gmail.com',
    // D2: no phone number in this repo, and the strict schema rejects a
    // `phone` field. The CVs (only) show a mobile number read at build time
    // from the CV_PHONE environment variable (Chad, 2026-12-13).
    location: 'Philippines',
    // Line 1 of the CVs' contact block (Chad, 2026-12-13).
    city: 'Quezon City, Metro Manila, Philippines', // country kept for overseas applications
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
    // CV skill lines, approved by Chad 2026-12-13 ("yes to all").
    skills: [
      // Verbatim from the software list on his CV ("Engr. Maddela - CV.pdf").
      {
        label: 'Software',
        items: ['MS Office', 'MS Project', 'AutoCAD', 'Civil 3D', 'STAAD V8i', 'Google SketchUp Pro', 'ETABS'],
        cvs: ['engineering', 'teaching'],
      },
      // IT CV: only tools already named in a cleared development project's
      // stack or in the security role's facets (content-guards checks this).
      { label: 'Languages', items: ['Python', 'TypeScript', 'Apps Script'], cvs: ['it'] },
      {
        label: 'Frameworks',
        items: [
          'React 18',
          'React Router',
          'Context API',
          'Vite',
          'Astro',
          'Tailwind CSS',
          'React Bootstrap',
          'Django REST Framework',
          'Node.js',
          'Express',
          'Celery',
          'Zod',
        ],
        cvs: ['it'],
      },
      { label: 'Data', items: ['PostgreSQL (Supabase)', 'MongoDB (Mongoose)', 'Redis'], cvs: ['it'] },
      {
        label: 'Cloud and APIs',
        items: ['AWS', 'ArcGIS JS SDK', 'Google Gemini API', 'JWT', 'Simple JWT', 'Passport (Google OAuth)'],
        cvs: ['it'],
      },
      { label: 'Security', items: ['SAST', 'DAST', 'JADX', 'Frida', 'HTTP Toolkit'], cvs: ['it'] },
      { label: 'Tools', items: ['VS Code', 'Android Studio'], cvs: ['it'] },
    ],
    // Chad, 2026-12-13.
    languages: ['English', 'Filipino'],
    references: 'Available upon request.',
    // Approved by Chad, 2026-12-13, with his figures (experience bullets).
    cvSummaries: {
      engineering:
        'Licensed civil engineer (PRC, 2018; B.S. Civil Engineering, FEU Institute of Technology) on the developer’s side of residential and estate projects since 2018: QA and project engineer at SM Development Corporation (all units of Vine Residences’ five towers), then project officer at Ortigas Land and Ayala Land Inc. (contracts up to PHP 30 million).',
      teaching:
        'Licensed civil engineer and part-time instructor at TUP Manila’s Physics Department (AY 2025–2026), teaching Statics, Dynamics and Mechanics of Deformable Bodies, University Physics, and STS to classes of about 55 engineering and technical students, with field experience from SMDC, Ortigas Land and Ayala Land projects.',
      research:
        'Research collaborator on AI-based road condition monitoring at TUP Manila: developed the RCMED dashboard for the Department of Public Works and Highways and co-authored six conference papers (two published, four accepted) on road damage detection and severity classification.',
      it: 'Security managed services associate at Accenture, assessing 13 Android apps per day with static and dynamic analysis (JADX, Frida, HTTP Toolkit). Web developer: built the RCMED dashboard (React, Django REST Framework, PostgreSQL, AWS) and an adaptive flashcard system; Skillsoft courses in CEH v13 and OWASP Top 10.',
    },
  },
] satisfies ProfileInput[];
