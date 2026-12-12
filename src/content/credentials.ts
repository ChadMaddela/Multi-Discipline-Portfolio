import type { CredentialInput } from '../schemas/credentials.ts';
import { todo } from '../lib/todo.ts';

/**
 * One credential per entry, grouped by domain. Never rendered as one flat
 * list. Where Section 3 does not state a type or issuer, it is a todo:
 * security readers check, so nothing here is inferred.
 */
const typeUnstated = (title: string) =>
  todo(`credential type for "${title}" (license | certification | module | training)`);
const issuerUnstated = (title: string) => todo(`issuer for "${title}"`);

/** A Skillsoft "Course Completion" badge; `badge` is its Accredible id. */
const skillsoft = (
  id: string,
  title: string,
  group: 'security' | 'professional',
  issued: string,
  badge: string,
) => {
  const series = /^(CEH v13|OWASP Top 10): /.exec(title)?.[1];
  return {
    id,
    title,
    series,
    credentialType: 'course',
    group,
    issuer: 'Skillsoft',
    issued,
    verifyUrl: `https://skillsoft.digitalbadges.skillsoft.com/${badge}`,
  } satisfies CredentialInput;
};

const primerli = (id: string, name: string, issued: string) =>
  ({
    id,
    title: `Primerli - ${name}`,
    credentialType: typeUnstated(`Primerli - ${name}`),
    group: 'professional',
    issuer: 'Primerli',
    issued,
  }) satisfies CredentialInput;

export const credentials = [
  // Engineering
  {
    id: 'prc-civil-engineer',
    title: 'Professional Civil Engineer',
    credentialType: 'license',
    group: 'engineering',
    issuer: 'PRC',
    // Section 3 gives the board-passed year; used as the issue date.
    issued: '2018',
    licenseNo: '0161021',
    rating: 83.12,
    place: 'Manila',
    validUntil: '2027-10-24',
  },
  {
    id: 'pollution-control-officer',
    title: 'Pollution Control Officer Accreditation Training',
    credentialType: 'training',
    group: 'engineering',
    issuer: 'Gaby Training Center',
    issued: '2023-12',
  },
  {
    id: 'performance-based-design',
    title: 'Performance Based Design',
    // Listed under "Seminars and Trainings" on the CV.
    credentialType: 'training',
    group: 'engineering',
    issuer: issuerUnstated('Performance Based Design'),
    issued: '2023-08',
  },
  {
    // CV, under "Certifications".
    id: 'autodesk-certification',
    title: 'Autodesk Certification',
    credentialType: 'certification',
    group: 'engineering',
    issuer: 'Autodesk',
    issued: '2012',
  },

  // Security. Skillsoft "Course Completion" badges (Accredible), read from
  // Chad's badge pages 2026-12-13. Titles and dates verbatim. CEH v13 is a set
  // of Skillsoft prep courses, not the EC-Council certification.
  skillsoft('ceh-v13-malware-threats', 'CEH v13: Malware Threats', 'security', '2026-04-16', 'a80ca4d6-5b4b-4d04-adf6-1cc792ebcf26'),
  skillsoft('ceh-v13-hacking-mobile-platforms', 'CEH v13: Hacking Mobile Platforms', 'security', '2026-04-16', '6836e6c4-9ab4-42db-bde1-794b626f0060'),
  skillsoft('ceh-v13-cryptography', 'CEH v13: Cryptography', 'security', '2026-04-16', 'ae1df460-8152-4e00-89cb-368f6d22824e'),
  skillsoft('ceh-v13-dos', 'CEH v13: Denial of Service (DoS)', 'security', '2026-04-16', '3e580f90-d0e2-4dc2-8f9c-2be9fb0d53c6'),
  skillsoft('sir-malware-analysis-essentials', 'Security Incident Response: Malware Analysis Essentials', 'security', '2026-04-16', '31a55e62-1430-4f48-85c2-f01d27eef226'),
  skillsoft('owasp-securing-web-applications', 'OWASP Top 10: Securing Web Applications', 'security', '2026-04-16', 'a3fd43f8-5295-469d-b9bf-7af799579da1'),
  skillsoft('owasp-a01-2021', 'OWASP Top 10: A01:2021-Broken Access Control', 'security', '2026-04-17', '6dbb2810-358b-4cd6-b5f6-032e3dad2008'),
  skillsoft('owasp-a02-2021', 'OWASP Top 10: A02:2021-Cryptographic Failures', 'security', '2026-04-17', '0b681e9b-089b-4ca9-8b6c-536af0b7667e'),
  skillsoft('owasp-a03-2021', 'OWASP Top 10: A03:2021-Injection', 'security', '2026-04-17', '9eeaa4e3-2320-473d-875a-09c33a11b6a7'),
  skillsoft('owasp-a04-2021', 'OWASP Top 10: A04:2021-Insecure Design', 'security', '2026-04-17', 'd4147ab1-9599-4368-beae-38c01cf6ed47'),
  skillsoft('owasp-a05-2021', 'OWASP Top 10: A05:2021-Security Misconfiguration', 'security', '2026-04-17', '04a70be1-4420-404e-b7e3-b98491490611'),
  skillsoft('owasp-a06-2021', 'OWASP Top 10: A06:2021-Vulnerable & Outdated Components', 'security', '2026-04-17', '011316be-f586-49fa-b008-74be2628dbe0'),
  skillsoft('owasp-a07-2021', 'OWASP Top 10: A07:2021-Identification & Authentication Failures', 'security', '2026-04-17', 'fd6f5ef2-4e3b-4f70-8140-ec59df63799f'),
  skillsoft('owasp-a08-2021', 'OWASP Top 10: A08:2021-Software & Data Integrity Failures', 'security', '2026-04-17', 'bf34f6e3-8c89-4c88-b9a9-a73ebade5024'),
  skillsoft('owasp-a09-2021', 'OWASP Top 10: A09:2021-Security Logging & Monitoring Failures', 'security', '2026-04-17', '6a470bea-a045-4c6d-aa78-084241fdb543'),
  skillsoft('owasp-a10-2021', 'OWASP Top 10: A10:2021-Server-Side Request Forgery (SSRF)', 'security', '2026-04-17', '0b465026-17f8-418d-8de1-2b5b6f51db68'),

  // Development
  {
    id: 'accenture-atas',
    title: 'Technology Analyst School (ATAS)',
    credentialType: typeUnstated('Technology Analyst School (ATAS)'),
    group: 'development',
    issuer: 'Accenture',
    issued: '2026',
  },
  {
    id: 'accenture-reinvention-java-bootcamp',
    title: 'Reinvention Full Stack Java Bootcamp',
    credentialType: typeUnstated('Reinvention Full Stack Java Bootcamp'),
    group: 'development',
    issuer: 'Accenture',
    issued: '2025',
  },
  {
    id: 'zuitt-full-stack-web-developer',
    title: 'Full Stack Web Developer',
    credentialType: typeUnstated('Full Stack Web Developer'),
    group: 'development',
    issuer: 'Zuitt',
    issued: { start: '2024-02', end: '2024-06' },
    hours: 180,
  },
  {
    id: 'zuitt-aws-managed-services',
    title: 'AWS: Managed Services',
    credentialType: typeUnstated('AWS: Managed Services'),
    group: 'development',
    issuer: 'Zuitt',
    issued: '2024-09',
    hours: 20,
  },
  {
    id: 'zuitt-aws-fundamentals',
    title: 'AWS: Fundamentals and Foundational Concepts',
    credentialType: typeUnstated('AWS: Fundamentals and Foundational Concepts'),
    group: 'development',
    issuer: 'Zuitt',
    issued: '2024-09',
    hours: 20,
  },
  {
    id: 'zuitt-aws-serverless-deployment',
    title: 'AWS: Serverless Deployment',
    credentialType: typeUnstated('AWS: Serverless Deployment'),
    group: 'development',
    issuer: 'Zuitt',
    issued: '2024-09',
    hours: 20,
  },
  {
    id: 'zuitt-laravel-mvc',
    title: 'Laravel MVC Full Stack Web App',
    credentialType: typeUnstated('Laravel MVC Full Stack Web App'),
    group: 'development',
    issuer: 'Zuitt',
    issued: '2024-08',
  },
  {
    id: 'zuitt-php-for-js',
    title: 'PHP for JS Developers',
    credentialType: typeUnstated('PHP for JS Developers'),
    group: 'development',
    issuer: 'Zuitt',
    issued: '2024-08',
  },
  {
    id: 'zuitt-mysql-for-mongodb',
    title: 'MySQL for MongoDB Developers',
    credentialType: typeUnstated('MySQL for MongoDB Developers'),
    group: 'development',
    issuer: 'Zuitt',
    issued: '2024-08',
  },
  {
    id: 'zuitt-wordpress-docker',
    title: 'WordPress with Docker',
    credentialType: typeUnstated('WordPress with Docker'),
    group: 'development',
    issuer: 'Zuitt',
    issued: '2024-07',
  },

  // Professional
  {
    id: 'software-product-management',
    title: 'Software Product Management: Foundational Concepts',
    credentialType: typeUnstated('Software Product Management: Foundational Concepts'),
    group: 'professional',
    issuer: issuerUnstated('Software Product Management: Foundational Concepts'),
    issued: todo('date for "Software Product Management: Foundational Concepts"'),
  },
  skillsoft('ai-in-telecommunications', 'AI in the Telecommunications Industry', 'professional', '2026-03-26', '7c5d3f7f-3616-45ba-8b36-f17ced5d450e'),
  skillsoft('ai-in-broadcasting-entertainment', 'AI in the Broadcasting and Entertainment Industry', 'professional', '2026-03-26', 'e30356d2-8e6e-4672-8e88-2629caf7e28b'),
  skillsoft('sdn-fundamentals', 'Software-Defined Networking Fundamentals', 'professional', '2026-03-26', 'd392cc6b-63e9-4ab0-9917-996ffc15fde9'),
  skillsoft('nfv-fundamentals', 'Network Function Virtualization Fundamentals', 'professional', '2026-03-26', 'a1dd8a9c-3f58-4b6c-aa69-11d5e8c9c10c'),
  // Primerli: titles and dates from Chad's LinkedIn screenshots (2026-12-13).
  // LinkedIn shows a "completed" badge but no credential type.
  primerli('primerli-media-industry-foundations', 'Media Industry Foundations', '2026-03'),
  primerli('primerli-film-tv-industry-foundations', 'Film and TV Industry Foundations', '2026-03'),
  primerli('primerli-telecommunications-network-industry-foundations', 'Telecommunications Network Industry Foundations', '2026-03'),
  primerli('primerli-video-gaming-industry-foundations', 'Video Gaming Industry Foundations', '2026-03'),
  primerli('primerli-software-industry-foundations', 'Software Industry Foundations', '2025-01'),
  {
    id: 'strategy-and-analytics-games',
    title: 'Strategy and Analytics Games',
    credentialType: typeUnstated('Strategy and Analytics Games'),
    group: 'professional',
    issuer: 'LinkedIn Learning',
    issued: '2024-12',
    hours: 16,
  },
  {
    id: 'dealing-with-clients',
    title: 'Dealing with Clients',
    // Listed under "Seminars and Trainings" on the CV.
    credentialType: 'training',
    group: 'professional',
    issuer: issuerUnstated('Dealing with Clients'),
    issued: '2023-10',
  },
  {
    id: 'seven-habits',
    title: '7 Habits of Highly Effective People',
    // Listed under "Seminars and Trainings" on the CV.
    credentialType: 'training',
    group: 'professional',
    issuer: issuerUnstated('7 Habits of Highly Effective People'),
    issued: '2023-05',
  },
  {
    id: 'effective-business-writing',
    title: 'Effective Business Writing',
    // Listed under "Seminars and Trainings" on the CV.
    credentialType: 'training',
    group: 'professional',
    issuer: issuerUnstated('Effective Business Writing'),
    issued: '2023-05',
  },
  {
    id: 'effective-virtual-presentation',
    title: 'Effective Virtual Presentation',
    // Listed under "Seminars and Trainings" on the CV.
    credentialType: 'training',
    group: 'professional',
    issuer: issuerUnstated('Effective Virtual Presentation'),
    issued: '2023-04',
  },
  {
    id: 'customer-experience-excellence',
    title: 'Ensuring Excellence in Customer Experience',
    // Listed under "Seminars and Trainings" on the CV.
    credentialType: 'training',
    group: 'professional',
    issuer: issuerUnstated('Ensuring Excellence in Customer Experience'),
    issued: '2023-03',
  },
] satisfies CredentialInput[];
