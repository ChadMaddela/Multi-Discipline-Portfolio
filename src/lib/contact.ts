/**
 * The /contact intent routes: one email link per hub intent, its subject
 * pre-filled. Pure, so the tests read the same subjects the page writes.
 */

/** "Portfolio: Civil engineering": where the email came from and what it is about. */
export const contactSubject = (domainLabel: string) => `Portfolio: ${domainLabel}`;

/** The intent's email link: the address, then the subject, encoded. */
export const contactMailto = (email: string, domainLabel: string) =>
  `mailto:${email}?subject=${encodeURIComponent(contactSubject(domainLabel))}`;
