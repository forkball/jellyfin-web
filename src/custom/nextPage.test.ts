import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';
import { describe, expect, it } from 'vitest';

import type { LibraryViewSettings } from 'types/library';

import { getNextPageSettings } from './nextPage';

const settings = { SortBy: [ItemSortBy.SortName], StartIndex: 100 } as LibraryViewSettings;

describe('getNextPageSettings', () => {
    it('moves on by one page and keeps the other settings', () => {
        expect(getNextPageSettings(settings, 100, 571)).toEqual({ ...settings, StartIndex: 200 });
    });

    it('stops on the last page', () => {
        expect(getNextPageSettings(settings, 100, 200)).toBeUndefined();
        expect(getNextPageSettings(settings, 100, 201)?.StartIndex).toBe(200);
    });

    it('does nothing when paging is off or the order is random', () => {
        expect(getNextPageSettings(settings, 0, 571)).toBeUndefined();
        expect(getNextPageSettings({ ...settings, SortBy: [ItemSortBy.Random] }, 100, 571)).toBeUndefined();
    });
});
