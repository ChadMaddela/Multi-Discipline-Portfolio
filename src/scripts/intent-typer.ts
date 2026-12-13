/**
 * Hub intent row: types each visitor intent after "I'm", like a search box
 * cycling through suggestions, and marks the matching link in the list
 * below. After the owner's previous site (typed.js: type 80 ms, back 80 ms,
 * loop), reimplemented here: no third-party script, and the CSP allows
 * only bundled code.
 *
 * Progressive enhancement. The list of links is the content and works
 * without this script. The typed line is aria-hidden (screen readers get
 * the list) and starts `hidden`, so it never shows without JS, and it never
 * shows under prefers-reduced-motion. It loops, so it carries a pause
 * button (WCAG 2.2.2), and it also pauses while the row is hovered or has
 * focus, and while the tab is hidden.
 *
 * Markup contract (IntentRow.astro):
 *   [data-intent-row]
 *     [data-intent-typer] (hidden)
 *       [data-intent-typed]  button[data-intent-pause]
 *     li[data-domain] > a[data-intent-label]   (one per intent)
 */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Milliseconds. Typing and deleting as typed.js was set; longer holds so a label can be read. */
const TIMING = { type: 80, erase: 40, hold: 1800, gap: 400 } as const;

const PAUSE_LABELS = { running: 'Pause the typing animation', paused: 'Play the typing animation' } as const;

interface Intent {
  readonly text: string;
  readonly accent: string | undefined;
  readonly item: HTMLElement;
}

interface TyperParts {
  readonly typer: HTMLElement;
  readonly typed: HTMLElement;
  readonly pause: HTMLButtonElement;
  readonly intents: readonly Intent[];
}

/** "Hiring a civil engineer" reads after "I'm" as "hiring a civil engineer". */
function asContinuation(label: string): string {
  return label.charAt(0).toLowerCase() + label.slice(1);
}

function findParts(root: HTMLElement): TyperParts | undefined {
  const typer = root.querySelector<HTMLElement>('[data-intent-typer]');
  const typed = root.querySelector<HTMLElement>('[data-intent-typed]');
  const pause = root.querySelector<HTMLButtonElement>('button[data-intent-pause]');
  if (!typer || !typed || !pause) return undefined;
  const intents = [...root.querySelectorAll<HTMLElement>('li[data-domain]')].flatMap((item) => {
    const label = item.querySelector('[data-intent-label]')?.textContent?.trim();
    return label ? [{ text: asContinuation(label), accent: item.dataset['domain'], item }] : [];
  });
  if (intents.length === 0) return undefined;
  return { typer, typed, pause, intents };
}

function mountTyper(root: HTMLElement): void {
  const parts = findParts(root);
  if (!parts) return;
  const { typer, typed, pause, intents } = parts;

  let index = 0;
  let shown = 0;
  let erasing = false;
  let timer: number | undefined;
  let userPaused = false;
  let hovered = false;
  let focused = false;

  const isRunning = (): boolean => !userPaused && !hovered && !focused && !document.hidden;

  const render = (): void => {
    const intent = intents[index];
    if (!intent) return;
    typed.textContent = intent.text.slice(0, shown);
    if (intent.accent) typer.dataset['domain'] = intent.accent;
    for (const other of intents) other.item.toggleAttribute('data-active', other === intent);
  };

  /** One step of the type → hold → erase → next cycle; returns the delay to the next step. */
  const step = (): number => {
    const intent = intents[index];
    if (!intent) return TIMING.gap;
    if (!erasing) {
      if (shown < intent.text.length) {
        shown += 1;
        return shown === intent.text.length ? TIMING.hold : TIMING.type;
      }
      erasing = true;
      return TIMING.erase;
    }
    if (shown > 0) {
      shown -= 1;
      return shown === 0 ? TIMING.gap : TIMING.erase;
    }
    erasing = false;
    index = (index + 1) % intents.length;
    return TIMING.type;
  };

  const tick = (): void => {
    const delay = step();
    render();
    timer = window.setTimeout(tick, delay);
  };

  const sync = (): void => {
    const running = isRunning();
    typer.dataset['paused'] = String(!running);
    if (running && timer === undefined) timer = window.setTimeout(tick, TIMING.type);
    if (!running && timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };

  const renderPause = (): void => {
    pause.setAttribute('aria-pressed', String(userPaused));
    pause.setAttribute('aria-label', userPaused ? PAUSE_LABELS.paused : PAUSE_LABELS.running);
  };

  pause.addEventListener('click', () => {
    userPaused = !userPaused;
    renderPause();
    sync();
  });
  root.addEventListener('pointerenter', () => {
    hovered = true;
    sync();
  });
  root.addEventListener('pointerleave', () => {
    hovered = false;
    sync();
  });
  // Focus on a link stops the line so it does not move while someone reads
  // the list; the pause button itself is exempt, or it could never resume.
  root.addEventListener('focusin', (event) => {
    focused = event.target !== pause;
    sync();
  });
  root.addEventListener('focusout', () => {
    focused = false;
    sync();
  });
  document.addEventListener('visibilitychange', sync);

  renderPause();
  render();
  typer.hidden = false;
  sync();
}

export function mountIntentTypers(): void {
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
  for (const root of document.querySelectorAll<HTMLElement>('[data-intent-row]')) mountTyper(root);
}
