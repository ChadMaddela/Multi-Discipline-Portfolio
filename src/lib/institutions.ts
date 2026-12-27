/**
 * Organisation logos for "Institutional engagements" (Chad chose logos over
 * text names, 2026-12-25). Keys are the exact `org` / `institution` strings
 * in experience.ts and education.ts; files are under src/assets/media/.
 *
 * Accenture's mark is from Wikimedia Commons; the others are from each
 * organisation's own website, except SMDC, cut from the Vine Residences badge
 * Chad supplied (SMDC's own file is 155x40). Organisations with no logo here
 * are simply not shown; tests require one for every shown employer.
 */
export const INSTITUTION_LOGOS: Readonly<Record<string, string>> = {
  Accenture: 'institutions/accenture.png',
  'TUP Manila': 'institutions/tup.png',
  'Ayala Land Inc.': 'institutions/ayala-land.png',
  'Ortigas Land Corporation': 'institutions/ortigas-land.png',
  'SM Development Corporation': 'institutions/smdc.png',
  'FEU Institute of Technology': 'institutions/feu-tech.png',
};

/** Distinct names in first-seen order, kept only when a logo exists. */
export function engagementsFrom(names: readonly string[]): { name: string; logo: string }[] {
  const seen = new Set<string>();
  return names.flatMap((name) => {
    const logo = INSTITUTION_LOGOS[name];
    if (logo === undefined || seen.has(name)) return [];
    seen.add(name);
    return [{ name, logo }];
  });
}
