/**
 * Professional snapshot: one figure per domain, counted from content, never
 * typed in. Labels approved by Chad (2026-12-25).
 *
 *   engineering  publishable projects with an organization (developments)
 *   teaching     courses tagged teaching
 *   research     publications on listed research entries, by status
 *   security     credentials in the security group
 *   development  publishable projects tagged development
 */
import type { DomainSlug } from './domains.ts';
import { selectProjectIndex, type ProjectLike } from './select.ts';

export type SnapshotCell = { domain: DomainSlug; value: number; label: string };

type Inputs = {
  projects: readonly (ProjectLike & { readonly organization?: string | undefined })[];
  teachingCourses: number;
  publications: readonly { readonly status: string }[];
  securityCredentials: number;
};

export function computeSnapshot({ projects, teachingCourses, publications, securityCredentials }: Inputs): SnapshotCell[] {
  const published = publications.filter((p) => p.status === 'published').length;
  const accepted = publications.filter((p) => p.status === 'accepted').length;
  const statuses = [published > 0 && `${published} published`, accepted > 0 && `${accepted} accepted`].filter(Boolean);
  const cells: SnapshotCell[] = [
    {
      domain: 'engineering',
      value: selectProjectIndex(projects, 'all').filter((p) => p.organization !== undefined).length,
      label: 'developments',
    },
    { domain: 'teaching', value: teachingCourses, label: 'courses at TUP Manila' },
    {
      domain: 'research',
      value: publications.length,
      label: `conference papers${statuses.length > 0 ? ` (${statuses.join(', ')})` : ''}`,
    },
    { domain: 'security', value: securityCredentials, label: 'security courses' },
    { domain: 'development', value: selectProjectIndex(projects, 'development').length, label: 'software projects' },
  ];
  return cells.filter((cell) => cell.value > 0);
}
