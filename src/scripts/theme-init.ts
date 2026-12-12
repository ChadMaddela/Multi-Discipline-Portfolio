/**
 * Pre-paint theme application. Serialised with `Function.prototype.toString`
 * into an inline <script> in <head> (BaseLayout), whose SHA-256 is added to the
 * page CSP. It must therefore be fully self-contained: no imports, no
 * references to anything outside its own body.
 *
 * Storage key and values are mirrored in theme-toggle.ts (THEME_STORAGE_KEY).
 */
export function initTheme(): void {
  try {
    const stored = window.localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') {
      document.documentElement.setAttribute('data-theme', stored);
    }
  } catch {
    // Storage unavailable (privacy mode, blocked): follow the system.
  }
}
