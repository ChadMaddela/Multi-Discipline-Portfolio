/**
 * Theme toggle: one button that switches between light and dark and persists
 * the choice to localStorage.
 *
 * Default is "system": with nothing stored, no data-theme is set and CSS
 * follows prefers-color-scheme (theme-init.ts applies a stored choice before
 * first paint). The button shows the mode in effect (moon in light, sun in
 * dark) and its label names the action ("Switch to dark theme").
 */
export const THEME_STORAGE_KEY = 'theme';

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

type Theme = 'light' | 'dark';

/** Accessible name for the button while each theme is in effect. */
const ACTION_LABELS = {
  light: 'Switch to dark theme',
  dark: 'Switch to light theme',
} as const satisfies Record<Theme, string>;

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark';
}

/** The explicit choice if there is one, else what the system asks for. */
function themeInEffect(): Theme {
  const pinned = document.documentElement.getAttribute('data-theme');
  if (isTheme(pinned)) return pinned;
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Not persisted (storage blocked); the theme still applies to this page view.
  }
}

function render(button: HTMLButtonElement, theme: Theme): void {
  button.dataset['current'] = theme;
  button.setAttribute('aria-label', ACTION_LABELS[theme]);
}

export function mountThemeToggle(): void {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('button[data-theme-toggle]')];
  if (buttons.length === 0) return;

  const renderAll = (): void => {
    const theme = themeInEffect();
    for (const button of buttons) render(button, theme);
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      applyTheme(themeInEffect() === 'dark' ? 'light' : 'dark');
      renderAll();
    });
  }
  // With no stored choice the system can change mode under us (e.g. sunset).
  window.matchMedia(DARK_SCHEME_QUERY).addEventListener('change', renderAll);

  // Render before revealing, so the icon does not animate on page load.
  renderAll();
  for (const button of buttons) button.hidden = false;
}
