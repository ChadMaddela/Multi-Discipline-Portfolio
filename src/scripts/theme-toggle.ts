/**
 * Theme toggle: system / light / dark, persisted to localStorage.
 * "system" removes both the stored value and the data-theme attribute, so
 * CSS falls back to prefers-color-scheme.
 */
export const THEME_STORAGE_KEY = 'theme';

const THEME_CHOICES = ['system', 'light', 'dark'] as const;
type ThemeChoice = (typeof THEME_CHOICES)[number];

function isThemeChoice(value: string | null | undefined): value is ThemeChoice {
  return (THEME_CHOICES as readonly (string | null | undefined)[]).includes(value);
}

function readChoice(): ThemeChoice {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

function applyChoice(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', choice);
  try {
    if (choice === 'system') window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Not persisted; the choice still applies for this page view.
  }
}

function syncPressed(group: HTMLElement, choice: ThemeChoice): void {
  for (const button of group.querySelectorAll<HTMLButtonElement>('button[data-theme-choice]')) {
    button.setAttribute('aria-pressed', String(button.dataset['themeChoice'] === choice));
  }
}

export function mountThemeToggles(): void {
  const groups = document.querySelectorAll<HTMLElement>('[data-theme-toggle]');
  const current = readChoice();
  for (const group of groups) {
    syncPressed(group, current);
    group.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('button[data-theme-choice]');
      const choice = button?.dataset['themeChoice'];
      if (!isThemeChoice(choice)) return;
      applyChoice(choice);
      for (const other of groups) syncPressed(other, choice);
    });
    group.hidden = false;
  }
}
