import { isTodo, type Maybe } from './todo.ts';

/** Structural so it accepts both schema input and output shapes. */
export interface PeriodLike {
  readonly start: Maybe<string>;
  readonly end: Maybe<string>;
}

export interface Dated {
  readonly periods: readonly PeriodLike[];
  readonly rangeDisplay?: 'combined' | 'separate';
  readonly sortAnchor?: Maybe<string> | undefined;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

/** Sorts after every real date. */
const PRESENT_KEY = '9999';

/** "2025" → "2025", "2025-10" → "Oct 2025", "2027-10-24" → "24 Oct 2027". */
export function formatPartialDate(value: string): string {
  if (value === 'present') return 'Present';
  const [year, month, day] = value.split('-');
  const monthName = month === undefined ? undefined : MONTHS[Number(month) - 1];
  if (monthName === undefined) return year ?? value;
  if (day === undefined) return `${monthName} ${year}`;
  return `${Number(day)} ${monthName} ${year}`;
}

function formatRange(start: string, end: string): string {
  return start === end
    ? formatPartialDate(start)
    : `${formatPartialDate(start)} – ${formatPartialDate(end)}`;
}

/**
 * Human-readable range, or `undefined` when any date it needs is a todo
 * (render nothing rather than half a range).
 */
export function formatPeriods(entry: Dated): string | undefined {
  const { periods } = entry;
  if (periods.some((p) => isTodo(p.start) || isTodo(p.end))) return undefined;
  const known = periods as readonly { start: string; end: string }[];

  if ((entry.rangeDisplay ?? 'combined') === 'separate') {
    return known.map((p) => formatRange(p.start, p.end)).join('; ');
  }
  const starts = known.map((p) => p.start).sort();
  const ends = known.map((p) => (p.end === 'present' ? PRESENT_KEY : p.end)).sort();
  const first = starts[0];
  const last = ends[ends.length - 1];
  if (first === undefined || last === undefined) return undefined;
  return formatRange(first, last === PRESENT_KEY ? 'present' : last);
}

/**
 * Recency key for newest-first ordering: latest known end, else latest known
 * start, else a resolved sortAnchor. `undefined` means the entry cannot be
 * placed and must be left out of chronological listings.
 */
export function sortKey(entry: Dated): string | undefined {
  const ends: string[] = [];
  const starts: string[] = [];
  for (const period of entry.periods) {
    if (!isTodo(period.end)) ends.push(period.end === 'present' ? PRESENT_KEY : period.end);
    if (!isTodo(period.start)) starts.push(period.start);
  }
  const latest = (values: string[]) => values.sort().at(-1);
  const anchor = entry.sortAnchor;
  return (
    latest(ends) ??
    latest(starts) ??
    (anchor === undefined || isTodo(anchor) ? undefined : anchor)
  );
}

/** Value for `<time datetime>`; partial dates are already valid there. */
export function toDatetimeAttr(value: string): string | undefined {
  return value === 'present' ? undefined : value;
}
