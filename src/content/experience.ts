import type { ExperienceInput } from '../schemas/experience.ts';

/**
 * Bullets are verbatim from spec Section 3 and approved in Chad's voice.
 * Do not edit their substance.
 */
export const experience = [
  {
    id: 'accenture-security-msa',
    title: 'Security Managed Services Associate',
    org: 'Accenture',
    // Office city from Chad, 2026-12-13.
    location: 'Mandaluyong City',
    periods: [{ start: '2026-03', end: 'present' }],
    domains: ['security'],
    bullets: [
      // Figure from Chad, 2026-12-13 (approved 2026-12-13).
      'Conduct static and dynamic security assessments of Android applications, 13 apps per day, identifying vulnerabilities, hidden obfuscation methods, and unauthorized or malicious third-party SDKs.',
      'Reverse engineer Android APKs to investigate application logic, deobfuscate protected code, and determine the behavior and intent of suspicious components.',
      'Analyze potentially malicious applications for spyware behavior, hidden functionality, and data exfiltration risk, documenting findings to support threat identification and risk classification.',
      'Support incident triage and containment by assessing the impact of identified threats and escalating with root cause analysis.',
      'Develop custom scripts in Python and Apps Script to automate repetitive analysis workflows, reducing triage time and accelerating incident containment.',
      'Apply SAST and DAST methodologies using JADX, Frida, and HTTP Toolkit to assess mobile application risk against security best practices and compliance requirements.',
    ],
    // /security index. Terms are copied from the cited bullet (1-based; case may differ) and the
    // schema rejects any term that is not in it: nothing here is new content.
    // Labels are structural.
    facets: [
      { label: 'Scope', bullet: 1, terms: ['Android applications', 'Third-party SDKs'] },
      { label: 'Methods', bullet: 6, terms: ['SAST', 'DAST'] },
      {
        label: 'Tools',
        bullet: 6,
        terms: ['JADX', 'Frida', 'HTTP Toolkit'],
        // Chad, 2026-12-13.
        ownerTerms: ['VS Code', 'Android Studio'],
      },
      { label: 'Scripting', bullet: 5, terms: ['Python', 'Apps Script'] },
    ],
    // Method and confidentiality note approved by Chad, 2026-12-13.
    method: [
      'Static pass: decompile the APK in JADX; map manifest permissions, exported components and bundled SDKs.',
      'Deobfuscate the code paths that matter: renamed classes, encrypted strings, reflection, dynamically loaded code.',
      'Dynamic pass: hook suspect calls at runtime with Frida; capture and decrypt traffic with HTTP Toolkit.',
      'Classify each component by behaviour and intent: benign, unauthorized, or malicious; spyware and exfiltration paths noted.',
      'Escalate with impact and root cause to support triage and containment.',
    ],
    confidentiality:
      'Assessments are client work under confidentiality: no client names, samples or findings are published here.',
  },
  {
    id: 'accenture-atas',
    title: 'Technology Analyst School (ATAS)',
    org: 'Accenture',
    // Office city from Chad, 2026-12-13.
    location: 'Mandaluyong City',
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
    unit: 'College of Science, Physics Department',
    // City from Chad, 2026-12-13 (CV right-hand column).
    location: 'Manila',
    employmentType: 'part-time',
    periods: [
      { start: '2025-10', end: '2025-12' },
      { start: '2026-01', end: '2026-05' },
    ],
    rangeDisplay: 'combined',
    domains: ['teaching'],
    bullets: [
      // Updated 2026-12-13 at Chad's request to match the courses he taught.
      // Class size from Chad, 2026-12-13 (approved 2026-12-13).
      'Delivered lectures and facilitated discussions for classes of about 55 engineering and technical students in Statics of Rigid Bodies, Dynamics of Rigid Bodies, Mechanics of Deformable Bodies, University Physics, and Science, Technology, and Society (STS), in accordance with the approved syllabus and course outcomes.',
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
    // Office city from Chad, 2026-12-13.
    location: 'Mandaluyong City',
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
    // City from Chad, 2026-12-13 (CV right-hand column).
    location: 'Manila',
    periods: [
      // Chad, 2026-12-13.
      { start: '2025-09', end: '2026-11' },
    ],
    domains: ['research', 'development', 'engineering'],
    bullets: [
      'Developed the Road Condition Monitoring and Evaluation Dashboard (RCMED) for the Department of Public Works and Highways, a full-stack web application that maps AI-detected road damage across the national road network to support maintenance prioritization.',
      'Built the frontend in React with ArcGIS mapping integration, georeferencing damage records against the Philippine RBIA kilometer post system for accurate field location.',
      'Developed the backend using Django REST Framework with JWT authentication and a PostgreSQL database, to be hosted on Google Cloud Platform, covering dashboard analytics, map services, reporting, and administrative account management.',
      'Coordinated and managed the dataset pipeline, including the precise labeling and annotation of road condition data for model training, supporting detection of potholes, cracks, alligator cracks, pumping, and depression with severity classification.',
      'Provided technical support to the project, ensuring milestones, development sprints, and deliverables were met on schedule.',
      "Contributed to the authoring of technical research papers, conference manuscripts, and literature reviews detailing the project's AI-driven infrastructure monitoring.",
    ],
  },
  // The four entries below are verbatim from Chad's CV ("Engr. Maddela - CV.pdf",
  // supplied 2026-12-13), including the "Project/s" lines.
  {
    id: 'ayala-land',
    title: 'Project Officer',
    org: 'Ayala Land Inc.',
    // City from Chad, 2026-12-13 (CV right-hand column).
    location: 'Makati City',
    // The CV (written while in the role) says "January 2025 - Present";
    // spec Section 3 gives the end as September 2025.
    periods: [{ start: '2025-01', end: '2025-09' }],
    dateSources: [{ source: 'CV', value: 'January 2025 - Present' }],
    domains: ['engineering'],
    bullets: [
      'Led end-to-end construction project lifecycle, from project planning and design review to procurement, bidding, awarding, execution, and turnover.',
      'Coordinated with contractors, consultants, and internal teams to ensure alignment with project scope, budget, and timelines.',
      'Managed cost monitoring and reconciliation processes, ensuring accuracy of billings and change orders prior to processing.',
      // Figures from Chad, 2026-12-13 (approved 2026-12-13).
      'Facilitated contractor negotiations, contract preparation, and technical evaluations during procurement and bidding stages, for deep-well, design, general, nature-trail and fencing contractors on contracts of up to PHP 30 million.',
      'Oversaw site progress, conducted regular inspections, and resolved on-ground issues through proactive coordination and reporting.',
      'Prepared technical reports, PowerPoint presentations, and construction documentation for internal stakeholders.',
      'Utilized AutoCAD, Civil 3D, SketchUp, and Microsoft Office (Word, Excel, PowerPoint) to support design evaluation, documentation, and project tracking.',
      'Ensured compliance with Ayala Land’s quality, safety, and sustainability standards across all assigned projects.',
    ],
    projects: ['ARILLO (An Ayala Land Estate)'],
  },
  {
    id: 'ortigas-land',
    title: 'Project Officer',
    org: 'Ortigas Land Corporation',
    // City from Chad, 2026-12-13 (CV right-hand column).
    location: 'Pasig City',
    periods: [{ start: '2023-04', end: '2024-06' }],
    dateSources: [{ source: 'CV', value: 'April 2023-June 2024' }],
    domains: ['engineering'],
    bullets: [
      // Team figures from Chad, 2026-12-13 (approved 2026-12-13).
      'Worked in a three-person developer-side team (two project officers and the project manager) overseeing all floors, managing a 25-engineer construction management team that supervised the general contractors and subcontractors.',
      'Oversaw the comprehensive production schedules and monitored the progress of projects, providing weekly updates to the VP of Operations.',
      'Orchestrated and oversaw relationships with customers, vendors, and subcontractors.',
      'Collaborated with the design team on all design-related aspects of the product and addressed any sourcing issues.',
      'Daily communication and coordination of schedules with the operations team members.',
      'Ensured the completion of final sign-offs and inspections.',
      'Efficiently handled client concerns, resolving them in a timely manner and providing updates on progress.',
      'Vigilantly monitored the quality assurance process to maintain safety compliance.',
      'Maintained a detailed record of all changes, encompassing purchase orders, change orders, and work orders.',
      'Worked closely with the purchasing department to manage budgets and select quality trade partners.',
      'Troubleshot and resolved issues related to daily construction activities.',
      "Offered strategic guidance to teams and managers to foster our company's culture and advance our business objectives.",
    ],
    projects: ['Maven @ Capitol Commons', 'The Empress'],
  },
  {
    id: 'smdc-project-engineer',
    title: 'Project Engineer',
    org: 'SM Development Corporation',
    // City from Chad, 2026-12-13 (CV right-hand column).
    location: 'Pasay City',
    // CV and PDS agree on September 2022; the CV gives the end.
    periods: [{ start: '2022-09', end: '2023-04' }],
    dateSources: [
      { source: 'CV', value: 'SEPT. 2022-APRIL 2023' },
      { source: 'PDS', value: 'start 09/18/2022' },
    ],
    domains: ['engineering'],
    bullets: [
      'Skillfully engaged in communication with clients, architects, designers, and contractors to ensure timely project delivery.',
      'Played a role in overseeing the establishment and execution of quality assurance protocols, leading to a reduction in customer grievances.',
      'Accomplished tasks with self-initiative, consistently keeping superiors informed of progress.',
      'Conducted routine inspections of production facilities and meticulously recorded observations.',
      // Scope from Chad, 2026-12-13 (approved 2026-12-13).
      'Inspected two floors of units at Glam Residences.',
      'Collaborated closely with the project manager to promptly address any outstanding issues.',
    ],
    projects: ['Vine Residences', 'Glam Residences'],
    // Chad, 2026-12-13: Vine is the main project of his SMDC experience.
    mainProject: 'Vine Residences',
  },
  {
    id: 'smdc-qa-engineer',
    title: 'Quality Assurance Engineer',
    org: 'SM Development Corporation',
    // City from Chad, 2026-12-13 (CV right-hand column).
    location: 'Pasay City',
    // Sources disagree on the months (start Jun vs Aug 2018, end Aug vs Sept
    // 2022) but all agree on the years, so the range is shown at year precision.
    periods: [{ start: '2018', end: '2022' }],
    dateSources: [
      { source: 'CV', value: 'AUG. 2018-SEPT. 2022' },
      { source: 'LinkedIn', value: 'Aug 2018–Aug 2022' },
      { source: 'PDS', value: 'from 06/16/2018' },
    ],
    domains: ['engineering'],
    bullets: [
      "Kept current records of all units by performing daily audits and making updates in the company's monitoring system.",
      'Oversaw the adherence to safety regulations by monitoring quality control procedures.',
      "Managed fit-out repairs conducted by a diverse team of contractors, ensuring that all work met the company's standards.",
      // Scope from Chad, 2026-12-13 (approved 2026-12-13).
      'Conducted daily quality assurance inspections of all units, amenities, parking and equipment across the five towers of Vine Residences, Towers 4 and 5 of Grass Residences (Fern Residences) and, with five other engineers, Towers C and D of Shore Residences, pinpointing problems and inconsistencies.',
      'Efficiently collaborated with the turnover team during the handover of approved units to unit owners, streamlining the process for maximum efficiency.',
    ],
    projects: ['Vine Residences', 'Trees Residences', 'Shore Residences', 'Grass Residences'], // Shore Residences, not Shore 2 (Chad, 2026-12-25)
    // Chad, 2026-12-13: Vine is the main project of his SMDC experience.
    mainProject: 'Vine Residences',
  },
  // Metrotech Steel (LinkedIn only) dropped at Chad's request, 2026-12-13.
] satisfies ExperienceInput[];
