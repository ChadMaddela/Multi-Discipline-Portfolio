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
