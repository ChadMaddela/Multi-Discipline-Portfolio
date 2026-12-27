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
    // The hub's meta description, for search results only (D14). Approved by
    // Chad, 2026-12-14.
    searchDescription:
      'Chad Maddela: licensed civil engineer, university instructor, research collaborator, cybersecurity analyst and web developer in the Philippines.',
    // Search snippets and link previews for /about, /contact and /projects.
    // Drafted 2026-12-28 from approved wording (bio, domain descriptions);
    // Chad asked for them the same day.
    pageDescriptions: {
      about:
        'About Chad Maddela: a licensed civil engineer who also teaches at TUP Manila, does research, and builds and secures software.',
      contact: 'Contact Chad Maddela about civil engineering, teaching, research, cybersecurity or web development.',
      projects: 'Projects by Chad Maddela: residential towers and estates, a road-monitoring dashboard and an adaptive learning tool.',
    },
    // Chad's wording, 2026-12-13: one per domain, each read after "I'm a"
    // in the hub's typed line.
    intents: [
      { label: 'Civil Engineer', domain: 'engineering' },
      { label: 'University Instructor', domain: 'teaching' },
      { label: 'Research Collaborator', domain: 'research' },
      { label: 'Cybersecurity Analyst', domain: 'security' },
      { label: 'Web Developer', domain: 'development' },
    ],
    // /about only (not the hub). Approved by Chad, 2026-12-13.
    // Chad's own portrait (2026-12-14), cropped 4:5, metadata stripped.
    portrait: { src: 'portrait.jpg', alt: 'Chad Maddela' },
    bio: [
      'I’m a licensed civil engineer who also teaches, does research, and builds and secures software. Since 2018 I have worked on the developer’s side of residential and estate projects, at SM Development Corporation, Ortigas Land and Ayala Land.',
      'At TUP Manila I teach statics, dynamics, mechanics of deformable bodies, physics and STS to engineering and technical students. I’m also part of RCMED, an AI-based road condition monitoring project for the Department of Public Works and Highways: I built its dashboard and co-authored six conference papers on road damage detection.',
      'At Accenture I assess Android applications for security issues, through reverse engineering, deobfuscation and analysis of malicious SDKs.',
    ],
    email: 'charlesmaddela@gmail.com',
    // D11: the /contact form posts to Chad's own Apps Script web app.
    contactEndpoint:
      'https://script.google.com/macros/s/AKfycbxe1MetgnGH8rW5XQoSxTF1HfV9u9MPN-8rtjSZguvCzwmhEqzAOiMqEgjYx3dYnxHM/exec',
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
        items: ['Google Cloud Platform', 'ArcGIS JS SDK', 'Google Gemini API', 'JWT', 'Simple JWT', 'Passport (Google OAuth)'],
        cvs: ['it'],
      },
      { label: 'Security', items: ['SAST', 'DAST', 'JADX', 'Frida', 'HTTP Toolkit'], cvs: ['it'] },
      { label: 'Tools', items: ['VS Code', 'Android Studio'], cvs: ['it'] },
    ],
    // Chad, 2026-12-13.
    languages: ['English', 'Filipino'],
    references: 'Available upon request.',
    // Approved by Chad, 2026-12-13, with his figures (experience bullets).
    // Industry CVs only: the teaching and research CVs keep the Harvard
    // format with no summary (Chad, 2026-12-13).
    // Each line is its own paragraph; IT split by field (Chad, 2026-12-13).
    cvSummaries: {
      engineering: [
        'Licensed civil engineer (PRC, 2018; B.S. Civil Engineering, FEU Institute of Technology) on the developer’s side of residential and estate projects since 2018: QA and project engineer at SM Development Corporation (all units of Vine Residences’ five towers), then project officer at Ortigas Land and Ayala Land Inc. (contracts up to PHP 30 million).',
      ],
      it: [
        'Security managed services associate at Accenture, assessing 13 Android apps per day with static and dynamic analysis (JADX, Frida, HTTP Toolkit); Skillsoft courses in CEH v13 and OWASP Top 10.',
        'Web developer: built the RCMED dashboard (React, Django REST Framework, PostgreSQL, Google Cloud Platform) and an adaptive flashcard system.',
      ],
    },
  },
] satisfies ProfileInput[];
