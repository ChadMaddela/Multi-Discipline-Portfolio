import type { DomainSlug } from '../lib/domains.ts';

/**
 * The hub's skill network (Chad, 2026-12-28): from LinkedIn banner option 14,
 * "Network", which he chose. Four fields up front, Engineering small and
 * quiet at the edge, and skills linked to their fields.
 *
 * Every skill label comes from content already on the site: CV skill lines
 * (profile.ts), project stacks, credential titles and domain descriptions.
 * tests/skill-network.test.ts checks that each word of each label appears
 * there. Positions are in the SVG's own units (WIDTH x HEIGHT).
 */

export const WIDTH = 700;
export const HEIGHT = 400;

export interface NetworkField {
  readonly domain: DomainSlug;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export interface NetworkSkill {
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly fields: readonly DomainSlug[];
}

export const fields: readonly NetworkField[] = [
  { domain: 'security', label: 'Security', x: 150, y: 150 },
  { domain: 'development', label: 'Development', x: 400, y: 105 },
  { domain: 'teaching', label: 'Teaching', x: 285, y: 290 },
  { domain: 'research', label: 'Research', x: 540, y: 250 },
];

/** Engineering: present, but small, faint and off to the side. */
export const quiet: NetworkField & { readonly links: readonly DomainSlug[] } = {
  domain: 'engineering',
  label: 'Engineering',
  x: 596,
  y: 70,
  links: ['development', 'research'],
};

export const skills: readonly NetworkSkill[] = [
  { label: 'JADX', x: 40, y: 80, fields: ['security'] },
  { label: 'Frida', x: 18, y: 192, fields: ['security'] },
  { label: 'HTTP Toolkit', x: 66, y: 262, fields: ['security'] },
  { label: 'OWASP Top 10', x: 196, y: 40, fields: ['security'] },
  { label: 'React', x: 326, y: 26, fields: ['development'] },
  { label: 'TypeScript', x: 466, y: 30, fields: ['development'] },
  { label: 'Django REST', x: 494, y: 156, fields: ['development'] },
  { label: 'Python', x: 446, y: 206, fields: ['development', 'research'] },
  { label: 'Statics', x: 168, y: 352, fields: ['teaching'] },
  { label: 'Dynamics', x: 288, y: 374, fields: ['teaching'] },
  { label: 'Physics', x: 398, y: 340, fields: ['teaching'] },
  { label: 'IEEE papers', x: 594, y: 322, fields: ['research'] },
  { label: 'Road damage detection', x: 462, y: 378, fields: ['research'] },
  { label: 'AutoCAD', x: 612, y: 24, fields: ['engineering'] },
  { label: 'ETABS', x: 640, y: 138, fields: ['engineering'] },
];
