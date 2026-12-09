import type { WalkthroughItem } from './step';
import { walkthroughPosition } from './walkthrough';

function item(page: string, label: string): WalkthroughItem {
  return { page, label, meaning: `${label} in English`, do: `Fill in ${label}.` };
}

const items = [item('Start', 'a'), item('Start', 'b'), item('Office', 'c'), item('Summary', 'd')];

describe('walkthroughPosition', () => {
  it('gives the item with its number and its page', () => {
    expect(walkthroughPosition(items, 1)).toEqual({
      item: items[1],
      number: 2,
      count: 4,
      pageNumber: 1,
      pageCount: 3,
      isFirst: false,
      isLast: false,
    });
  });

  it('counts a new page each time the page changes', () => {
    expect(walkthroughPosition(items, 2)?.pageNumber).toBe(2);
    expect(walkthroughPosition(items, 3)?.pageNumber).toBe(3);
  });

  it('counts a page again when the site comes back to it', () => {
    const back = [...items, item('Start', 'e')];
    expect(walkthroughPosition(back, 4)).toMatchObject({ pageNumber: 4, pageCount: 4 });
  });

  it('marks the first and the last item', () => {
    expect(walkthroughPosition(items, 0)).toMatchObject({ isFirst: true, isLast: false });
    expect(walkthroughPosition(items, 3)).toMatchObject({ isFirst: false, isLast: true });
  });

  it('marks a single item as both first and last', () => {
    expect(walkthroughPosition([items[0]], 0)).toMatchObject({ isFirst: true, isLast: true });
  });

  it('moves an index outside the list to the nearest item', () => {
    expect(walkthroughPosition(items, -2)?.number).toBe(1);
    expect(walkthroughPosition(items, 9)?.number).toBe(4);
    expect(walkthroughPosition(items, 1.7)?.number).toBe(2);
  });

  it('gives null for an empty list', () => {
    expect(walkthroughPosition([], 0)).toBeNull();
  });
});
