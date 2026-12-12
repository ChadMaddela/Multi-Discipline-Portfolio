export interface PersonName {
  readonly plain: string;
  readonly honorific: string;
}

/**
 * "Engr. Chad Maddela" only where the engineering credential is the point
 * (spec Section 3); plain "Chad Maddela" everywhere else.
 */
export function displayName(name: PersonName, options: { formal: boolean }): string {
  return options.formal ? `${name.honorific} ${name.plain}` : name.plain;
}

/**
 * Given name and surname from the plain name, for typesetting the two halves
 * differently (D4: surname in italic). Everything after the first word is the
 * surname; a single-word name has an empty surname.
 */
export function splitName(plain: string): { given: string; surname: string } {
  const [given = '', ...rest] = plain.trim().split(/\s+/);
  return { given, surname: rest.join(' ') };
}
