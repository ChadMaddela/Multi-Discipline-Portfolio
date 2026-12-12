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
    credentialType: typeUnstated('Performance Based Design'),
    group: 'engineering',
    issuer: issuerUnstated('Performance Based Design'),
    issued: '2023-08',
  },

  // Security
  {
    id: 'ceh-v13',
    title: 'Certified Ethical Hacker v13 (CEH v13)',
    credentialType: todo(
      'confirm CEH scope: LinkedIn lists "CEH v13: Malware Threats" (a single module); the Accenture CV lists the full certification',
    ),
    group: 'security',
    issuer: issuerUnstated('Certified Ethical Hacker v13 (CEH v13)'),
    issued: '2026',
    unresolved: true,
  },
  {
    id: 'malware-analysis-essentials',
    title: 'Malware Analysis Essentials',
    credentialType: typeUnstated('Malware Analysis Essentials'),
    group: 'security',
    issuer: issuerUnstated('Malware Analysis Essentials'),
    issued: '2026',
  },
  {
    id: 'owasp-top-10',
    title: 'OWASP Top 10',
    credentialType: typeUnstated('OWASP Top 10'),
    group: 'security',
    issuer: issuerUnstated('OWASP Top 10'),
    issued: '2026',
  },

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
  {
    id: 'ai-in-telecommunications',
    title: 'AI in the Telecommunications Industry',
    credentialType: typeUnstated('AI in the Telecommunications Industry'),
    group: 'professional',
    issuer: issuerUnstated('AI in the Telecommunications Industry'),
    issued: todo('date for "AI in the Telecommunications Industry"'),
  },
  {
    id: 'primerli-media-industry-foundations',
    // Verbatim. Section 3 does not say whether "Primerli" is the issuer.
    title: 'Primerli — Media Industry Foundations',
    credentialType: typeUnstated('Primerli — Media Industry Foundations'),
    group: 'professional',
    issuer: todo('issuer for "Primerli — Media Industry Foundations": is Primerli the issuer or part of the title?'),
    issued: todo('date for "Primerli — Media Industry Foundations"'),
  },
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
    id: 'jobstreet-excel-excellence',
    title: 'Excel Excellence',
    credentialType: typeUnstated('Excel Excellence'),
    group: 'professional',
    issuer: 'Jobstreet',
    issued: '2024-07',
  },
  {
    id: 'jobstreet-word-for-work',
    title: 'Word for Work',
    credentialType: typeUnstated('Word for Work'),
    group: 'professional',
    issuer: 'Jobstreet',
    issued: '2024-07',
  },
  {
    id: 'dealing-with-clients',
    title: 'Dealing with Clients',
    credentialType: typeUnstated('Dealing with Clients'),
    group: 'professional',
    issuer: issuerUnstated('Dealing with Clients'),
    issued: '2023-10',
  },
  {
    id: 'seven-habits',
    title: '7 Habits of Highly Effective People',
    credentialType: typeUnstated('7 Habits of Highly Effective People'),
    group: 'professional',
    issuer: issuerUnstated('7 Habits of Highly Effective People'),
    issued: '2023-05',
  },
  {
    id: 'effective-business-writing',
    title: 'Effective Business Writing',
    credentialType: typeUnstated('Effective Business Writing'),
    group: 'professional',
    issuer: issuerUnstated('Effective Business Writing'),
    issued: '2023-05',
  },
  {
    id: 'effective-virtual-presentation',
    title: 'Effective Virtual Presentation',
    credentialType: typeUnstated('Effective Virtual Presentation'),
    group: 'professional',
    issuer: issuerUnstated('Effective Virtual Presentation'),
    issued: '2023-04',
  },
  {
    id: 'customer-experience-excellence',
    title: 'Ensuring Excellence in Customer Experience',
    credentialType: typeUnstated('Ensuring Excellence in Customer Experience'),
    group: 'professional',
    issuer: issuerUnstated('Ensuring Excellence in Customer Experience'),
    issued: '2023-03',
  },
] satisfies CredentialInput[];
