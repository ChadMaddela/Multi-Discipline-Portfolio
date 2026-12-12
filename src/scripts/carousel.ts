/**
 * Progressive enhancement for scroll-snap carousels (hub featured projects).
 * The markup already scrolls and snaps without this; the script adds:
 *   - previous/next buttons that move one card (aria-disabled at the ends,
 *     so a focused button keeps focus when it reaches an end)
 *   - a position indicator for the cards fully in view: "02 / 07" or
 *     "01–03 / 07"
 * Controls stay hidden when every card fits. No autoplay.
 *
 * Markup contract (FeaturedProjects.astro):
 *   [data-carousel]
 *     [data-carousel-controls] (hidden)
 *       [data-carousel-status] button[data-carousel-prev] button[data-carousel-next]
 *     [data-carousel-track] > li (cards)
 */
import { indexNumber } from '@/lib/featured';

/** Sub-pixel rounding allowance when comparing scroll and box edges. */
const EDGE_TOLERANCE_PX = 2;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

type Direction = -1 | 1;

interface CarouselParts {
  readonly track: HTMLElement;
  readonly cards: readonly HTMLElement[];
  readonly controls: HTMLElement;
  readonly status: HTMLElement;
  readonly prev: HTMLButtonElement;
  readonly next: HTMLButtonElement;
}

interface VisibleRange {
  readonly first: number;
  readonly last: number;
}

function findParts(root: HTMLElement): CarouselParts | undefined {
  const track = root.querySelector<HTMLElement>('[data-carousel-track]');
  const controls = root.querySelector<HTMLElement>('[data-carousel-controls]');
  const status = root.querySelector<HTMLElement>('[data-carousel-status]');
  const prev = root.querySelector<HTMLButtonElement>('button[data-carousel-prev]');
  const next = root.querySelector<HTMLButtonElement>('button[data-carousel-next]');
  if (!track || !controls || !status || !prev || !next) return undefined;
  const cards = [...track.children].filter((child): child is HTMLElement => child instanceof HTMLElement);
  return { track, cards, controls, status, prev, next };
}

/** Indices of the first and last cards wholly inside the track's content box. */
function visibleRange(track: HTMLElement, cards: readonly HTMLElement[]): VisibleRange {
  const style = getComputedStyle(track);
  const box = track.getBoundingClientRect();
  const left = box.left + Number.parseFloat(style.paddingLeft) - EDGE_TOLERANCE_PX;
  const right = box.right - Number.parseFloat(style.paddingRight) + EDGE_TOLERANCE_PX;

  let first = -1;
  let last = -1;
  let nearest = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  cards.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    if (rect.left >= left && rect.right <= right) {
      if (first === -1) first = index;
      last = index;
    }
    const distance = Math.abs(rect.left - left);
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });
  // Mid-swipe on a narrow screen no card is whole: report the one nearest the start.
  return first === -1 ? { first: nearest, last: nearest } : { first, last };
}

function formatStatus({ first, last }: VisibleRange, total: number): string {
  const range = first === last ? indexNumber(first + 1) : `${indexNumber(first + 1)}–${indexNumber(last + 1)}`;
  return `${range} / ${indexNumber(total)}`;
}

function setDisabled(button: HTMLButtonElement, disabled: boolean): void {
  button.setAttribute('aria-disabled', String(disabled));
}

/** Scroll position that puts `card` at the start edge (the first card's is 0). */
function scrollPositionOf(card: HTMLElement, cards: readonly HTMLElement[]): number {
  const [first] = cards;
  return first ? card.offsetLeft - first.offsetLeft : 0;
}

/** Long enough for a smooth scroll to settle where `scrollend` is unsupported. */
const SETTLE_FALLBACK_MS = 700;

function mountCarousel(root: HTMLElement): void {
  const parts = findParts(root);
  if (!parts || parts.cards.length === 0) return;
  const { track, cards, controls, status, prev, next } = parts;
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);

  const maxScroll = (): number => track.scrollWidth - track.clientWidth;

  const update = (): void => {
    const max = maxScroll();
    const scrollable = max > EDGE_TOLERANCE_PX;
    controls.hidden = !scrollable;
    if (!scrollable) return;
    setDisabled(prev, track.scrollLeft <= EDGE_TOLERANCE_PX);
    setDisabled(next, track.scrollLeft >= max - EDGE_TOLERANCE_PX);
    status.textContent = formatStatus(visibleRange(track, cards), cards.length);
  };

  /** Last card whose start the track can scroll to (later ones are already in view there). */
  const lastReachable = (): number => {
    const max = maxScroll();
    return Math.max(cards.findLastIndex((card) => scrollPositionOf(card, cards) <= max + EDGE_TOLERANCE_PX), 0);
  };

  /*
   * Moves to the card before/after the first one fully in view. While a
   * smooth scroll is still running, a second press counts from where the
   * first is heading, so quick presses each advance one card. The position
   * is clamped (not the index), so "next" always reaches the true end even
   * where the end run-out padding is not part of the scroll range.
   */
  let heading: number | undefined;
  let settleTimer = 0;
  const settle = (): void => {
    heading = undefined;
    window.clearTimeout(settleTimer);
  };

  const move = (direction: Direction) => (): void => {
    const button = direction === 1 ? next : prev;
    if (button.getAttribute('aria-disabled') === 'true') return;
    const from = heading ?? visibleRange(track, cards).first;
    const target = Math.min(Math.max(from + direction, 0), cards.length - 1);
    const card = cards[target];
    if (!card) return;
    heading = Math.min(target, lastReachable());
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, SETTLE_FALLBACK_MS);
    track.scrollTo({
      left: Math.min(scrollPositionOf(card, cards), maxScroll()),
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  };

  let frame = 0;
  const scheduleUpdate = (): void => {
    if (frame !== 0) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };

  prev.addEventListener('click', move(-1));
  next.addEventListener('click', move(1));
  /*
   * Tabbing into a peeking card: the browser scrolls it only "nearest", and
   * snapping can leave it half out of view with its focus ring cut off.
   * Bring the card's start to the start edge instead (after the browser's
   * own focus scroll has run).
   */
  const revealFocused = (event: FocusEvent): void => {
    const { target } = event;
    if (!(target instanceof Node)) return;
    const index = cards.findIndex((card) => card.contains(target));
    const card = cards[index];
    if (!card) return;
    window.requestAnimationFrame(() => {
      const { first, last } = visibleRange(track, cards);
      if (index >= first && index <= last) return;
      track.scrollTo({
        left: Math.min(scrollPositionOf(card, cards), maxScroll()),
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    });
  };

  track.addEventListener('focusin', revealFocused);
  track.addEventListener('scroll', scheduleUpdate, { passive: true });
  track.addEventListener('scrollend', settle);
  new ResizeObserver(scheduleUpdate).observe(track);

  root.setAttribute('aria-roledescription', 'carousel');
  update();
}

export function mountCarousels(): void {
  for (const root of document.querySelectorAll<HTMLElement>('[data-carousel]')) mountCarousel(root);
}
