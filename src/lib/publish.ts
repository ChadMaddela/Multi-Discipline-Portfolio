/** Structural mirror of the Clearance schema output. */
export type ClearanceLike =
  | { readonly status: 'cleared'; readonly clearedBy: string; readonly clearedOn: string }
  | { readonly status: 'pending' }
  | { readonly status: 'denied' };

export function isCleared(clearance: ClearanceLike): boolean {
  return clearance.status === 'cleared';
}

/**
 * Disclosure gate: render nothing not marked cleared. Projects carry
 * `clearance`; research entries carry `listable`.
 */
export function isPublishable(
  entry: { readonly clearance: ClearanceLike } | { readonly listable: ClearanceLike },
): boolean {
  return isCleared('clearance' in entry ? entry.clearance : entry.listable);
}
