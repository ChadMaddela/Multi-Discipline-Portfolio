import { isPublishable, type ClearanceLike } from './publish.ts';

interface FeaturableLike {
  readonly featuredOrder?: number | undefined;
  readonly clearance: ClearanceLike;
}

/**
 * Hub featured list (D5): every project with a `featuredOrder`, in that
 * order, minus anything still behind the disclosure gate.
 */
export function selectFeatured<T extends FeaturableLike>(projects: readonly T[]): (T & { featuredOrder: number })[] {
  return projects
    .filter((p): p is T & { featuredOrder: number } => p.featuredOrder !== undefined && isPublishable(p))
    .sort((a, b) => a.featuredOrder - b.featuredOrder);
}

/** "01" … "05": the hub's index numbers. */
export function indexNumber(order: number): string {
  return String(order).padStart(2, '0');
}
