/**
 * The five domains, in hub order. This tuple is the single source for the
 * DomainSlug enum, the route names, and the `[data-domain]` accent keys in
 * src/styles/themes.css.
 */
export const DOMAIN_SLUGS = [
  'engineering',
  'teaching',
  'research',
  'security',
  'development',
] as const;

export type DomainSlug = (typeof DOMAIN_SLUGS)[number];

/** Credentials group by domain, plus general professional training. */
export const CREDENTIAL_GROUPS = [...DOMAIN_SLUGS, 'professional'] as const;

export type CredentialGroup = (typeof CREDENTIAL_GROUPS)[number];

export function isDomainSlug(value: string): value is DomainSlug {
  return (DOMAIN_SLUGS as readonly string[]).includes(value);
}
