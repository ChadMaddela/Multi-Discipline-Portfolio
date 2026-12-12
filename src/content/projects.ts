import type { ProjectInput } from '../schemas/projects.ts';
import { todo } from '../lib/todo.ts';

/**
 * Every project here is sourced: RCMED from spec Section 3, the rest from the
 * public READMEs and manifests of Chad's GitHub repositories (read 2026-12-12).
 * Nothing renders unless its clearance is `cleared`; links and media carry their
 * own clearance on top of the project's.
 */
export const projects = [
  {
    id: 'rcmed',
    title: 'Road Condition Monitoring and Evaluation Dashboard',
    shortTitle: 'RCMED',
    featuredOrder: 1,
    domains: ['research', 'development', 'engineering'],
    domainTodos: [
      todo('security tag: name the concrete security work before restoring'),
    ],
    // D6: Chad confirmed the project is public through its co-authored IEEE
    // publications. Screenshots and data samples still need their own clearance.
    clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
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
    // The RCMED-WebApp repository is private, so there is no code link.
    // Publication links belong here once their titles and DOIs are supplied.
    links: [],
    relatedExperience: 'tup-rcmed-technical-assistant',
  },
  {
    id: 'flashcard-system',
    title: 'AI-Driven Adaptive Flash Learning System',
    shortTitle: 'Flashcard System',
    featuredOrder: 2,
    domains: ['development'],
    domainTodos: [
      todo('research/teaching tags: the repo ties this system to a study by Reyes; confirm Chad’s role before tagging'),
    ],
    clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
    problem: todo('Flashcard System problem statement'),
    // From the repository README.
    approach:
      'Teachers upload study materials (PDF, DOCX, PPT, images) and the system generates adaptive flashcards with Google Gemini. Students practise with the flashcards, submit answers, and receive mastery analytics. Generation runs as a background task so uploads return immediately.',
    outcome: todo('Flashcard System outcome: users, study results, deployment status'),
    stack: [
      'React 18',
      'Vite',
      'React Router',
      'Django REST Framework',
      'Simple JWT',
      'PostgreSQL (Supabase)',
      'Celery',
      'Redis',
      'Google Gemini API',
    ],
    media: [],
    links: [
      {
        label: 'Source on GitHub',
        url: 'https://github.com/ChadMaddela/AI_FLASHCARD_SYSTEM',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
      },
      {
        label: 'Live app',
        url: 'https://ai-flashcard-system.vercel.app',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
      },
    ],
  },
  {
    id: 'course-booking',
    title: 'Course Booking System',
    shortTitle: 'Course Booking',
    featuredOrder: 3,
    domains: ['development'],
    clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
    problem: todo('Course Booking problem statement and context (bootcamp project?)'),
    // From the project card on the previous portfolio.
    approach: 'React.js course booking system with user enrollment and administrative tools.',
    outcome: todo('Course Booking outcome'),
    stack: [
      'React 18',
      'React Bootstrap',
      'React Router',
      'Node.js',
      'Express',
      'MongoDB (Mongoose)',
      'JWT',
      'Passport (Google OAuth)',
    ],
    media: [],
    // Held back: Course-Booking-Backend has login credentials committed in
    // "s49 readme.txt". Clear these once that file is removed from the repo.
    links: [
      {
        label: 'Frontend source on GitHub',
        url: 'https://github.com/ChadMaddela/Course-Booking',
        clearance: { status: 'pending' },
      },
      {
        label: 'Backend source on GitHub',
        url: 'https://github.com/ChadMaddela/Course-Booking-Backend',
        clearance: { status: 'pending' },
      },
    ],
  },
  {
    id: 'portfolio',
    title: 'Multi-discipline portfolio',
    shortTitle: 'This portfolio',
    featuredOrder: 4,
    domains: ['development', 'security'],
    clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
    // From spec Section 7.
    problem:
      'The previous site presented Chad solely as a full-stack web developer, with dead links and placeholder text.',
    // From spec Sections 5 and 6.
    approach:
      'A static Astro site with typed, schema-validated content, self-hosted fonts, no third-party requests, and a strict Content Security Policy.',
    outcome: todo('Portfolio outcome: securityheaders.com grade and Lighthouse scores once live'),
    stack: ['Astro', 'TypeScript', 'Tailwind CSS', 'Zod'],
    media: [],
    // The repository is private today; clear this when it is made public.
    links: [
      {
        label: 'Source on GitHub',
        url: 'https://github.com/ChadMaddela/Multi-Discipline-Portfolio',
        clearance: { status: 'pending' },
      },
    ],
  },
] satisfies ProjectInput[];
