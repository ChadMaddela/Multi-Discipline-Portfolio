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
    // From the TUP experience entry.
    summary: 'Dashboard mapping AI-detected road damage across the national road network.',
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
      // Hosting target: Google Cloud Platform, not AWS (Chad, 2026-12-16).
      'Google Cloud Platform',
      'Python (AI/ML model)',
    ],
    // Screens from the RCMED technical presentation (D12): Chad has the project
    // lead's go-ahead (2026-12-14). The signed-in account is "System Admin";
    // the road photos show no readable plates or faces at this size.
    media: [
      {
        src: 'rcmed/map.webp',
        kind: 'screen',
        alt: 'RCMED map view: a pothole detected on Kamuning Road, pinned on satellite imagery with its kilometre marker and severity class, beside the severity and damage-category filters.',
        caption: 'Map view: each detection is plotted at its kilometre post and filtered by severity and damage category.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-14' },
      },
      {
        src: 'rcmed/detections.webp',
        kind: 'screen',
        alt: 'RCMED media gallery: road photos from one upload batch, with the model’s pothole and crack detections boxed and scored.',
        caption: 'Media gallery: uploaded road imagery with the detection model’s boxes and confidence scores.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-14' },
      },
      {
        src: 'rcmed/architecture.webp',
        kind: 'diagram',
        alt: 'RCMED architecture: client media flows to the React frontend and the Django REST Framework API, backed by PostgreSQL and object storage on Supabase; Celery workers, coordinated through Redis, ingest and deduplicate uploads, run YOLO inference and build reports.',
        caption: 'Architecture: Celery workers ingest and deduplicate uploads, run YOLO detection and build reports behind the Django REST API.',
        layout: 'narrow',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-14' },
      },
    ],
    // Chad made RCMED-WebApp public on 2026-12-13 (visibility checked).
    links: [
      {
        label: 'Source on GitHub',
        url: 'https://github.com/ChadMaddela/RCMED-WebApp',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-13' },
      },
    ],
    relatedExperience: 'tup-rcmed-technical-assistant',
  },
  {
    id: 'flashcard-system',
    title: 'AI-Driven Adaptive Flash Learning System',
    shortTitle: 'Flashcard System',
    featuredOrder: 3,
    // From the repository README.
    summary: 'Adaptive flashcards generated from study materials, with student mastery tracking.',
    domains: ['development', 'research'],
    clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
    role: 'Sole developer',
    // Chad confirmed (2026-12-13) he is the sole developer, built the system to
    // the study's requirements, and has clearance to name the study.
    context:
      'Built as the system required by the study “Development and Validation of AI-Driven Adaptive Flash Learning System for Teaching Anatomy and Physiology” (Reyes), developed to the study’s requirements.',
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
    // Screens from a local demo run of the repository (D12), on SQLite with
    // demo accounts and demo cards; no production data. Chad asked for these
    // screenshots on 2026-12-14.
    media: [
      {
        src: 'flashcard-system/review.webp',
        kind: 'screen',
        alt: 'Flashcard System student view, “Learning Hub”: two multiple-choice cards on the heart, one answered “Left atrium” and rated “Confident”, each tagged with its sub-topic and mastery level.',
        caption: 'Review: students answer each card and rate their confidence; cards are tagged by sub-topic and mastery level. Demo data.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-14' },
      },
      {
        src: 'flashcard-system/student-analytics.webp',
        kind: 'screen',
        alt: 'Flashcard System “My Learning Analytics”: cards seen, mastered and due, overall accuracy, and the number of cards at each mastery level from 0 to 5.',
        caption: 'Student analytics: cards seen, due and mastered, with the spread across mastery levels. Demo data.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-14' },
      },
      {
        src: 'flashcard-system/class-analytics.webp',
        kind: 'screen',
        alt: 'Flashcard System teacher view, “Class Analytics”: student count, class accuracy, a table of average mastery and accuracy per sub-topic, and a PDF export button.',
        caption: 'Class analytics: teachers see mastery and accuracy per sub-topic, per student, and can export a PDF. Demo data.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-14' },
      },
    ],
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
    shortTitle: 'Course Booking System',
    featuredOrder: 5,
    // From the previous portfolio's project card, plus the bootcamp context.
    summary: 'Course enrollment with administrative tools, built for the Zuitt bootcamp.',
    domains: ['development'],
    clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-12' },
    // Chad (2026-12-13): "just say that it is a project for the bootcamp".
    context: 'A project for the Zuitt Full Stack Web Development bootcamp.',
    problem: todo('Course Booking problem statement'),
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
    // From the previous portfolio's project image ("Course Booking.png"),
    // cropped to the top: the course cards below held test data. Chad asked
    // for this crop on 2026-12-28.
    media: [
      {
        src: 'course-booking/home.webp',
        kind: 'screen',
        alt: 'Course Booking System home page: a “Zuitt Booking” navigation bar with Home, Courses, Register and Login, the heading “Zuitt Coding Bootcamp”, the line “Opportunities for everyone, everywhere” and an “Enroll now!” button.',
        caption: 'Home page, with links to the course list, registration and login.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-28' },
      },
    ],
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
    title: 'Multi-Discipline Portfolio',
    shortTitle: 'Multi-Discipline Portfolio',
    featuredOrder: 7,
    // From spec Sections 5 and 6.
    summary: 'Static Astro site: validated content, no third-party requests, strict CSP.',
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
    // Screenshots of the site itself, taken from the local build on
    // 2026-12-27. Chad asked for a picture on this project the same day.
    media: [
      {
        src: 'portfolio/projects.webp',
        kind: 'screen',
        alt: 'The portfolio’s Projects page in dark mode: domain filters with project counts, and project cards with screenshots of RCMED and the Flashcard System behind their titles.',
        caption: 'Projects page, dark mode: filter by domain; each card shows its project’s image behind the title.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-27' },
      },
      {
        src: 'portfolio/case-study.webp',
        kind: 'screen',
        alt: 'The portfolio’s Arillo case study in light mode: the title, developer and summary on the left, and an aerial photo of the estate with the Arillo logo on the right, fading into the page.',
        caption: 'Case study, light mode: the project photo sits behind the heading and fades into the page.',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-27' },
      },
    ],
    // Made public by Chad on 2026-12-13 (visibility checked).
    links: [
      {
        label: 'Source on GitHub',
        url: 'https://github.com/ChadMaddela/Multi-Discipline-Portfolio',
        clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-13' },
      },
    ],
  },
  ...builtProjects(),
] satisfies ProjectInput[];

/**
 * Developments from the "Project/s" lines of Chad's CV (2026-12-13). Names and
 * employers are verbatim. Roles and the scope descriptions come from Chad
 * (2026-12-13): at Ortigas Land and Ayala Land he was Project Officer, in
 * effect assistant project manager on the developer's (owner's) side; at
 * Ortigas for a specific building, at Ayala Land for the whole estate. The
 * SMDC descriptions summarise the CV bullets of the role he held there.
 */
function builtProjects(): ProjectInput[] {
  const ortigasScope =
    'Project Officer on the developer’s side, in effect assistant project manager, managing the overall project for this building.';
  const smdcQaScope =
    'Quality assurance on the developer’s side: daily inspections, fit-out repairs carried out by contractors, unit records, and turnover of approved units to owners.';
  const smdcEngineerScope =
    'Project Engineer on the developer’s side: coordination with clients, architects, designers and contractors, and the quality assurance protocols for the project.';

  /** One cleared photo and the development's logo, when Chad supplied them. */
  type Visuals = {
    photo?: { src: string; alt: string; focus?: 'left' | 'center' | 'right' | 'top' | 'bottom' };
    logo?: { src: string; shape: 'round' | 'wide' };
  };
  // Developers' marketing images and Chad's own photos, with his verbal
  // confirmation to use them; no per-image credit (Chad, 2026-12-25). The
  // Arillo and Maven logos are cut from their marketing images.
  const photoClearance = { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-25' } as const;

  const built = (
    id: string,
    title: string,
    organization: string,
    role: string,
    approach: string,
    relatedExperience: string,
    featuredOrder?: number,
    summary?: string,
    visuals: Visuals = {},
  ): ProjectInput => ({
    id,
    title,
    shortTitle: title,
    ...(featuredOrder === undefined ? {} : { featuredOrder }),
    ...(summary === undefined ? {} : { summary }),
    domains: ['engineering'],
    clearance: { status: 'cleared', clearedBy: 'Chad Maddela', clearedOn: '2026-12-13' },
    organization,
    role,
    problem: todo(`${title}: project-specific problem or scope`),
    approach,
    outcome: todo(`${title}: outcome (turnover, scale, figures)`),
    media: visuals.photo ? [{ ...visuals.photo, kind: 'photo', clearance: photoClearance }] : [],
    ...(visuals.logo ? { logo: visuals.logo } : {}),
    links: [],
    relatedExperience,
  });

  return [
    built(
      'arillo',
      // Sentence case at Chad's request (2026-12-13); the CV sets it in capitals.
      'Arillo',
      'Ayala Land Inc.',
      'Project Officer',
      'Project Officer on the developer’s side, in effect assistant project manager for the whole estate, managing its overall planning, development, and construction.',
      'ayala-land',
      2,
      // Ayala Land and Inquirer coverage of the estate's launch (Dec 2023).
      '62-hectare leisure and eco-tourism estate in Nasugbu, Batangas.',
      {
        photo: { src: 'arillo/estate.jpg', alt: 'Aerial view of the Arillo estate: rolling grassland with a pond and scattered trees, wooded hills and a mountain range behind.', focus: 'center' },
        logo: { src: 'logos/arillo.png', shape: 'wide' },
      },
    ),
    built('maven-capitol-commons', 'Maven @ Capitol Commons', 'Ortigas Land Corporation', 'Project Officer', ortigasScope, 'ortigas-land', 4,
      // Ortigas Land and CTBUH Skyscraper Center listings.
      '62-storey residential tower at Capitol Commons, Pasig City.', {
        photo: { src: 'maven-capitol-commons/tower.jpg', alt: 'Rendering of the Maven tower against a bright blue sky.', focus: 'top' },
        logo: { src: 'logos/maven-capitol-commons.png', shape: 'wide' },
      }),
    built('the-empress', 'The Empress', 'Ortigas Land Corporation', 'Project Officer', ortigasScope, 'ortigas-land', undefined,
      // Ortigas Land, Inquirer and BusinessWorld coverage.
      '56-storey residential tower at Capitol Commons, Ortigas Center, Pasig City.', {
        photo: { src: 'the-empress/tower.jpg', alt: 'The Empress tower seen from street level, rising above trees beside a neighbouring tower.', focus: 'top' },
        logo: { src: 'logos/the-empress.png', shape: 'wide' },
      }),
    // Chad: "Vine Residences I am QA Engineer".
    built('vine-residences', 'Vine Residences', 'SM Development Corporation', 'Quality Assurance Engineer', smdcQaScope, 'smdc-qa-engineer', 6,
      // SMDC property page and Inquirer coverage.
      'Five residential towers on a 3.1-hectare site in Novaliches, Quezon City.', {
        photo: { src: 'vine-residences/courtyard.jpg', alt: 'Vine Residences courtyard: landscaped gardens and a pool between the residential towers.', focus: 'center' },
        logo: { src: 'logos/vine-residences.png', shape: 'round' },
      }),
    // Summaries below from SMDC property pages and Inquirer/Philstar coverage
    // (2026-12-13). Tower counts are left out where sources disagree.
    built('glam-residences', 'Glam Residences', 'SM Development Corporation', 'Project Engineer', smdcEngineerScope, 'smdc-project-engineer', undefined,
      '45-storey residential tower on EDSA in South Triangle, Quezon City.', {
        // The Glam wordmark is part of this image; there is no separate logo.
        photo: { src: 'glam-residences/tower.jpg', alt: 'Glam Residences tower lit at dusk, with the Glam Residences wordmark across it.', focus: 'center' },
      }),
    built('trees-residences', 'Trees Residences', 'SM Development Corporation', 'Quality Assurance Engineer', smdcQaScope, 'smdc-qa-engineer', undefined,
      '8.3-hectare master-planned residential community near SM City Fairview, Quezon City.', {
        photo: { src: 'trees-residences/pool.jpg', alt: 'Trees Residences: a pool deck in front of low-rise residential buildings under a blue sky.', focus: 'center' },
        logo: { src: 'logos/trees-residences.png', shape: 'round' },
      }),
    // Shore Residences, not Shore 2 (Chad corrected this 2026-12-25). Only the
    // location is stated: SMDC's own page for it is gone, and the area and
    // tower count in other sources disagree or describe Shore 2.
    built('shore-residences', 'Shore Residences', 'SM Development Corporation', 'Quality Assurance Engineer', smdcQaScope, 'smdc-qa-engineer', undefined,
      'Residential towers in the Mall of Asia Complex, Pasay City.', {
        photo: { src: 'shore-residences/pool.jpg', alt: 'Shore Residences: a wide amenity pool between white residential towers at sunset.', focus: 'center' },
        logo: { src: 'logos/shore-residences.png', shape: 'round' },
      }),
    built('grass-residences', 'Grass Residences', 'SM Development Corporation', 'Quality Assurance Engineer', smdcQaScope, 'smdc-qa-engineer', undefined,
      'Residential towers beside SM City North EDSA, linked to the mall by a covered bridgeway, Quezon City.', {
        photo: { src: 'grass-residences/towers-night.jpg', alt: 'Grass Residences at night, seen from above: lit pools and gardens between the towers.', focus: 'center' },
        logo: { src: 'logos/grass-residences.png', shape: 'round' },
      }),
  ];
}
