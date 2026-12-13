/**
 * `/projects/?domain=<slug>` alias (spec Section 2: filtered views are
 * linkable by URL state).
 *
 * The filtered views are real pages (`/projects/<slug>/`), so the filter works
 * with JS off and the site never emits `?domain=` links. The query form is
 * only accepted from outside: a tiny inline script on `/projects/` sends it to
 * the matching page with `location.replace` (no extra history entry), keeping
 * any `#hash`. With JS off, or for `all` and unknown values, the All list
 * stays.
 *
 * `projectAlias` is serialised with `Function.prototype.toString` into that
 * script (see projectAliasScript), whose SHA-256 goes into the page CSP. It
 * must stay self-contained: no imports, no references to anything outside
 * its own body. Its inputs are passed in as literals.
 */

/**
 * The filtered page a `?domain=` query asks for, or `undefined` to stay.
 * Case and surrounding space are ignored; a missing, empty, unknown or
 * repeated `domain` parameter gives `undefined`.
 */
export function projectAlias(search: string, slugs: readonly string[], base: string): string | undefined {
  const values = new URLSearchParams(search).getAll('domain');
  if (values.length !== 1) return undefined;
  const value = String(values[0]).trim().toLowerCase();
  if (slugs.indexOf(value) === -1) return undefined;
  return base.replace(/\/+$/, '') + '/projects/' + value + '/';
}

/**
 * The inline script body for `/projects/`. Built from the exact function
 * source at render time, so its CSP hash cannot drift from what ships.
 */
export function projectAliasScript(slugs: readonly string[], base: string): string {
  return (
    `(function(){var to=(${projectAlias.toString()})(location.search,${JSON.stringify(slugs)},${JSON.stringify(base)});` +
    'if(to)location.replace(to+location.hash);})();'
  );
}
