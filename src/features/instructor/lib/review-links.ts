import type { ReviewQueueItem } from '@/types/instructor'

/**
 * Where a queue row goes when opened: a quiz is marked question by question, other work as
 * a whole. Kept out of the component file so fast refresh stays intact (ADR-007).
 */
export function reviewLinkFor(item: Pick<ReviewQueueItem, 'id' | 'kind'>): string {
  return item.kind === 'quiz'
    ? `/teach/review/attempt/${item.id}`
    : `/teach/review/submission/${item.id}`
}
