// Where the student is in a booking walkthrough (#15, #146): the guide shows one field or
// choice at a time, and says which page of the booking site it is on.

import type { WalkthroughItem } from './step';

export interface WalkthroughPosition {
  readonly item: WalkthroughItem;
  /** The item's number, from 1. */
  readonly number: number;
  readonly count: number;
  /** The number of the item's page, from 1. Items on the same page follow each other. */
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly isFirst: boolean;
  readonly isLast: boolean;
}

/**
 * The item at `index` with its numbers. An index outside the list is moved to the nearest
 * item; an empty list gives null.
 */
export function walkthroughPosition(
  items: readonly WalkthroughItem[],
  index: number,
): WalkthroughPosition | null {
  if (items.length === 0) return null;
  const at = Math.min(Math.max(Math.trunc(index), 0), items.length - 1);
  const pageStarts = items
    .map((item, i) => i === 0 || item.page !== items[i - 1].page)
    .map((starts, i) => (starts ? i : -1))
    .filter((i) => i >= 0);
  return {
    item: items[at],
    number: at + 1,
    count: items.length,
    pageNumber: pageStarts.filter((start) => start <= at).length,
    pageCount: pageStarts.length,
    isFirst: at === 0,
    isLast: at === items.length - 1,
  };
}
