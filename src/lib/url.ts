/**
 * Base-aware internal URL (D1). Every internal link goes through this so a
 * host or base-path change is configuration only.
 *
 *   href('/security')        → '/security/'          (base '/')
 *   href('/security')        → '/Portfolio/security/' (base '/Portfolio')
 *   href('/cv.pdf')          → '/cv.pdf'  (files keep their extension)
 *   href('/projects?domain=security#list') keeps query and hash.
 *
 * Page paths get a trailing slash to match `trailingSlash: 'always'`.
 */
export function href(path: string, base: string = import.meta.env.BASE_URL): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) {
    throw new Error(`href() is for internal paths only, got "${path}"`);
  }
  const match = /^([^?#]*)(.*)$/.exec(path);
  const pathname = match?.[1] ?? '';
  const suffix = match?.[2] ?? '';

  const trimmedBase = base.replace(/\/+$/, '');
  const trimmedPath = pathname.replace(/^\/+/, '');
  const lastSegment = trimmedPath.split('/').at(-1) ?? '';
  const isFile = lastSegment.includes('.');
  const needsSlash = trimmedPath !== '' && !isFile && !trimmedPath.endsWith('/');

  const joined = `${trimmedBase}/${trimmedPath}${needsSlash ? '/' : ''}`;
  return `${joined}${suffix}`;
}
