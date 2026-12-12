import type { ExperienceInput } from '../schemas/experience.ts';
import { todo } from '../lib/todo.ts';

/**
 * Bullets are verbatim from spec Section 3 and approved in Chad's voice.
 * Do not edit their substance.
 */
export const experience = [
  {
    id: 'accenture-security-msa',
    title: 'Security Managed Services Associate',
    org: 'Accenture',
    periods: [{ start: '2026-03', end: 'present' }],
    domains: ['security'],
    bullets: [
      'Conduct static and dynamic security assessments of Android applications, identifying vulnerabilities, hidden obfuscation methods, and unauthorized or malicious third-party SDKs.',
      'Reverse engineer Android APKs to investigate application logic, deobfuscate protected code, and determine the behavior and intent of suspicious components.',
      'Analyze potentially malicious applications for spyware behavior, hidden functionality, and data exfiltration risk, documenting findings to support threat identification and risk classification.',
      'Support incident triage and containment by assessing the impact of identified threats and escalating with root cause analysis.',
      'Develop custom scripts in Python and Apps Script to automate repetitive analysis workflows, reducing triage time and accelerating incident containment.',
      'Apply SAST and DAST methodologies using JADX, Frida, and HTTP Toolkit to assess mobile application risk against security best practices and compliance requirements.',
    ],
  },
  {
    id: 'accenture-atas',
    title: 'Technology Analyst School (ATAS)',
    org: 'Accenture',
    designation: 'Trainee / Team Member',
    employmentType: 'trainee',
    periods: [{ start: '2026-02', end: '2026-03' }],
    domains: ['development'],
    bullets: [
      'Served as Team Researcher on a cross-functional international Agile team delivering the Star Homes project, aligning sprint objectives and resolving technical constraints through to successful delivery.',
    ],
  },
  {
    id: 'tup-part-time-instructor',
    title: 'Part-Time Instructor',
    org: 'TUP Manila',
    unit: 'Physics Department, College of Science',
    employmentType: 'part-time',
    periods: [
      { start: '2025-10', end: '2025-12' },
      { start: '2026-01', end: '2026-05' },
    ],
    rangeDisplay: 'combined',
    domains: ['teaching'],
    bullets: [
      'Delivered lectures and facilitated discussions in Engineering Physics and Engineering Mechanics (Statics) in accordance with the approved syllabus and course outcomes.',
      'Prepared lesson plans, instructional materials, quizzes, examinations, and other assessment tools.',
      'Evaluated student performance and provided timely feedback to support learning and academic development.',
      'Maintained accurate records of attendance, grades, and academic requirements while observing university policies and departmental guidelines.',
      'Applied field experience from construction and infrastructure practice to ground theoretical concepts in real engineering applications.',
    ],
  },
  {
    id: 'accenture-reinvention-bootcamp',
    title: 'Reinvention Full Stack Bootcamp',
    org: 'Accenture',
    designation: 'Trainee',
    employmentType: 'trainee',
    periods: [{ start: '2025-09', end: '2026-01' }],
    domains: ['development'],
    bullets: [
      'Engineered and maintained scalable full-stack microservices using Java, Spring Boot, ReactJS, and MySQL to support robust backend functionality.',
      'Built responsive, consistently styled user interfaces with Tailwind CSS across client applications.',
    ],
  },
  {
    id: 'tup-rcmed-technical-assistant',
    title: 'Technical Assistant II',
    org: 'TUP Manila',
    unit: 'RCMED Project',
    periods: [
      {
        start: todo('RCMED Technical Assistant II start date'),
        end: todo('RCMED Technical Assistant II end date, or present'),
      },
    ],
    // No date is derivable from any source, so the anchor is unknown too.
    // Until resolved this entry has no sort key and stays out of timelines.
    sortAnchor: todo('RCMED dates unknown: needed to place this role in the timeline'),
    domains: ['research', 'development', 'engineering'],
    bullets: [
      'Developed the Road Condition Monitoring and Evaluation Dashboard (RCMED) for the Department of Public Works and Highways, a full-stack web application that maps AI-detected road damage across the national road network to support maintenance prioritization.',
      'Built the frontend in React with ArcGIS mapping integration, georeferencing damage records against the Philippine RBIA kilometer post system for accurate field location.',
      'Developed the backend using Django REST Framework with JWT authentication and a PostgreSQL database, deployed on AWS, covering dashboard analytics, map services, reporting, and administrative account management.',
      'Coordinated and managed the dataset pipeline, including the precise labeling and annotation of road condition data for model training, supporting detection of potholes, cracks, alligator cracks, pumping, and depression with severity classification.',
      'Provided technical support to the project, ensuring milestones, development sprints, and deliverables were met on schedule.',
      "Contributed to the authoring of technical research papers, conference manuscripts, and literature reviews detailing the project's AI-driven infrastructure monitoring.",
    ],
  },
  {
    id: 'ayala-land',
    title: todo('Ayala Land job title'),
    org: 'Ayala Land',
    periods: [{ start: todo('Ayala Land start date'), end: '2025-09' }],
    domains: ['engineering'],
    bullets: todo('Ayala Land bullets'),
  },
  {
    id: 'smdc-project-engineer',
    title: 'Project Engineer',
    org: 'SMDC',
    periods: [
      {
        start: todo('confirm SMDC Project Engineer start: CV and PDS differ in precision'),
        end: todo('confirm SMDC Project Engineer end: only the CV gives one'),
      },
    ],
    // Both sources agree on September 2022; used for ordering only.
    sortAnchor: '2022-09',
    dateSources: [
      { source: 'CV', value: 'Sept 2022–Apr 2023' },
      { source: 'PDS', value: 'start 09/18/2022' },
    ],
    domains: ['engineering'],
    bullets: todo('SMDC Project Engineer bullets'),
  },
  {
    id: 'smdc-qa-engineer',
    title: 'QA Engineer',
    org: 'SMDC',
    periods: [
      {
        start: todo('confirm SMDC QA Engineer start: LinkedIn says Aug 2018, PDS says 06/16/2018'),
        end: todo('confirm SMDC QA Engineer end: only LinkedIn gives one (Aug 2022)'),
      },
    ],
    // Both sources agree on 2018; used for ordering only.
    sortAnchor: '2018',
    dateSources: [
      { source: 'LinkedIn', value: 'Aug 2018–Aug 2022' },
      { source: 'PDS', value: 'from 06/16/2018' },
    ],
    domains: ['engineering'],
    bullets: todo('SMDC QA Engineer bullets'),
  },
  {
    id: 'metrotech-steel',
    title: todo('Metrotech Steel job title (on LinkedIn only, absent from CV and PDS)'),
    org: 'Metrotech Steel',
    periods: [{ start: '2017', end: '2018' }],
    dateSources: [{ source: 'LinkedIn', value: '2017–2018' }],
    domains: ['engineering'],
    bullets: todo('Metrotech Steel bullets'),
  },
] satisfies ExperienceInput[];
