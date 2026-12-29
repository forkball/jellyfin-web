export interface GridLayout {
    columns: number;
    rowHeight: number;
}

export interface ItemRange {
    start: number;
    /** Exclusive */
    end: number;
}

interface VisibleRangeOptions extends GridLayout {
    /** How far the top of the grid is above the top of the viewport, in pixels. */
    offset: number;
    viewportHeight: number;
    total: number;
}

/** Gets the items to render: the visible rows plus one screen above and below. */
export const getVisibleRange = ({ offset, viewportHeight, columns, rowHeight, total }: VisibleRangeOptions): ItemRange => {
    const lastRow = Math.max(0, Math.ceil(total / columns) - 1);
    const overscan = Math.ceil(viewportHeight / rowHeight);
    const firstVisible = Math.min(lastRow, Math.max(0, Math.floor(offset / rowHeight)));
    const lastVisible = Math.min(lastRow, Math.max(0, Math.floor((offset + viewportHeight) / rowHeight)));

    return {
        start: Math.max(0, firstVisible - overscan) * columns,
        end: Math.min(total, (lastVisible + overscan + 1) * columns)
    };
};

/** Gets the server pages that contain a range of items, plus the page after it. */
export const getPagesInRange = ({ start, end }: ItemRange, pageSize: number, total: number): number[] => {
    if (total <= 0) return [];
    const lastPage = Math.floor((total - 1) / pageSize);
    const first = Math.min(lastPage, Math.floor(start / pageSize));
    const last = Math.min(lastPage, Math.floor(Math.max(start, end - 1) / pageSize) + 1);
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
};

/** Gets the height of the rows that are not rendered above and below a range. */
export const getSpacerHeights = ({ start, end }: ItemRange, { columns, rowHeight }: GridLayout, total: number) => ({
    top: Math.floor(start / columns) * rowHeight,
    bottom: Math.max(0, Math.ceil(total / columns) - Math.ceil(end / columns)) * rowHeight
});
