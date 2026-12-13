/**
 * Hub intent line: types each visitor intent after "I'm", like a search box
 * cycling through suggestions, and highlights the domain card it points to.
 * After the owner's previous site (typed.js: type 80 ms, back 80 ms, loop),
 * reimplemented here: no third-party script, and the CSP allows only
 * bundled code.
 *
 * Progressive enhancement. The domain cards are the links and work without
 * this script. The typed line is aria-hidden, starts `hidden`, and never
 * shows under prefers-reduced-motion. It loops, so it carries a pause
 * button (WCAG 2.2.2); it also pauses while the pointer or focus is on the
 * line or the cards, and while the tab is hidden.
 *
 * Markup contract:
 *   [data-intent-typer][data-intents='[{"label","domain"}]'] (hidden)   IntentRow.astro
 *     [data-intent-typed]  button[data-intent-pause]
 *   li[data-domain-card="<slug>"]   (one per domain)                     DomainCard.astro
 */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Milliseconds. Typing and deleting as typed.js was set; longer holds so a label can be read. */
const TIMING = { type: 80, erase: 40, hold: 1800, gap: 400 } as const;

const PAUSE_LABELS = { running: 'Pause the typing animation', paused: 'Play the typing animation' } as const;

interface Intent {
  readonly text: string;
  readonly card: HTMLElement;
}

/** "Hiring a civil engineer" reads after "I'm" as "hiring a civil engineer". */
function asContinuation(label: string): string {
  return label.charAt(0).toLowerCase() + label.slice(1);
}

function isIntentData(value: unknown): value is { label: string; domain: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'label' in value &&
    'domain' in value &&
    typeof value.label === 'string' &&
    typeof value.domain === 'string'
  );
}

function readIntents(typer: HTMLElement): Intent[] {
  let data: unknown;
  try {
    data = JSON.parse(typer.dataset['intents'] ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data.filter(isIntentData).flatMap((entry) => {
    const card = document.querySelector<HTMLElement>(`[data-domain-card="${CSS.escape(entry.domain)}"]`);
    return card ? [{ text: asContinuation(entry.label), card }] : [];
  });
}

export function mountIntentTyper(): void {
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
  const typer = document.querySelector<HTMLElement>('[data-intent-typer]');
  const typed = typer?.querySelector<HTMLElement>('[data-intent-typed]');
  const pause = typer?.querySelector<HTMLButtonElement>('button[data-intent-pause]');
  if (!typer || !typed || !pause) return;
  const intents = readIntents(typer);
  if (intents.length === 0) return;

  let index = 0;
  let shown = 0;
  let erasing = false;
  let timer: number | undefined;
  let userPaused = false;
  const holders = new Set<object>();

  const isRunning = (): boolean => !userPaused && holders.size === 0 && !document.hidden;

  const render = (): void => {
    const intent = intents[index];
    if (!intent) return;
    typed.textContent = intent.text.slice(0, shown);
    const domain = intent.card.dataset['domain'];
    if (domain) typer.dataset['domain'] = domain;
    for (const other of intents) other.card.toggleAttribute('data-active', other === intent);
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

  // Hold still while someone points at or tabs through the line or the
  // cards, so the highlight never jumps under them. The pause button's own
  // focus does not hold, or it could never resume.
  const cardList = intents[0]?.card.parentElement;
  for (const region of cardList ? [typer, cardList] : [typer]) {
    region.addEventListener('pointerenter', () => {
      holders.add(region);
      sync();
    });
    region.addEventListener('pointerleave', () => {
      holders.delete(region);
      sync();
    });
    const focusKey = { region };
    region.addEventListener('focusin', (event) => {
      if (event.target === pause) holders.delete(focusKey);
      else holders.add(focusKey);
      sync();
    });
    region.addEventListener('focusout', () => {
      holders.delete(focusKey);
      sync();
    });
  }
  document.addEventListener('visibilitychange', sync);

  renderPause();
  render();
  typer.hidden = false;
  sync();
}
