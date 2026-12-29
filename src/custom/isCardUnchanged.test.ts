import { describe, expect, it } from 'vitest';

import type { ItemDto } from 'types/base/models/item-dto';

import { isCardUnchanged } from './isCardUnchanged';

const item: ItemDto = { Id: 'a' };

describe('isCardUnchanged', () => {
    it('is true for the same item and equal options', () => {
        expect(isCardUnchanged(
            { item, cardOptions: { showTitle: true } },
            { item, cardOptions: { showTitle: true } }
        )).toBe(true);
    });

    it('is false when the item was replaced', () => {
        expect(isCardUnchanged(
            { item, cardOptions: {} },
            { item: { ...item }, cardOptions: {} }
        )).toBe(false);
    });

    it('is false when an option changed, was added or was removed', () => {
        const prev = { item, cardOptions: { showTitle: true } };
        expect(isCardUnchanged(prev, { item, cardOptions: { showTitle: false } })).toBe(false);
        expect(isCardUnchanged(prev, { item, cardOptions: { showTitle: true, showYear: true } })).toBe(false);
        expect(isCardUnchanged(prev, { item, cardOptions: {} })).toBe(false);
    });
});
