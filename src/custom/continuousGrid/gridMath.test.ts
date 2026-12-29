import { describe, expect, it } from 'vitest';

import { getPagesInRange, getSpacerHeights, getVisibleRange } from './gridMath';

const grid = { columns: 6, rowHeight: 300, viewportHeight: 900, total: 571 };

describe('getVisibleRange', () => {
    it('starts at the first item and renders a screen ahead', () => {
        expect(getVisibleRange({ ...grid, offset: -100 })).toEqual({ start: 0, end: 36 });
    });

    it('renders whole rows around the viewport', () => {
        expect(getVisibleRange({ ...grid, offset: 3000 })).toEqual({ start: 42, end: 102 });
    });

    it('stays in range at and past the end', () => {
        const range = getVisibleRange({ ...grid, offset: 1e6 });
        expect(range.end).toBe(571);
        expect(range.start).toBeLessThan(range.end);
        expect(range.start % grid.columns).toBe(0);
    });
});

describe('getPagesInRange', () => {
    it('includes the page after the range', () => {
        expect(getPagesInRange({ start: 0, end: 36 }, 100, 571)).toEqual([ 0, 1 ]);
        expect(getPagesInRange({ start: 90, end: 150 }, 100, 571)).toEqual([ 0, 1, 2 ]);
    });

    it('stops at the last page', () => {
        expect(getPagesInRange({ start: 540, end: 571 }, 100, 571)).toEqual([ 5 ]);
        expect(getPagesInRange({ start: 0, end: 36 }, 571, 571)).toEqual([ 0 ]);
        expect(getPagesInRange({ start: 0, end: 0 }, 100, 0)).toEqual([]);
    });
});

describe('getSpacerHeights', () => {
    it('adds up to the full height of the grid', () => {
        const range = { start: 42, end: 102 };
        const { top, bottom } = getSpacerHeights(range, grid, grid.total);
        const rendered = (range.end - range.start) / grid.columns * grid.rowHeight;
        expect(top + rendered + bottom).toBe(Math.ceil(571 / 6) * 300);
    });
});
