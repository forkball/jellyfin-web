import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';
import { SortOrder } from '@jellyfin/sdk/lib/generated-client/models/sort-order';
import { describe, expect, it } from 'vitest';

import { type LibraryViewSettings, ViewMode } from 'types/library';
import { LibraryTab } from 'types/libraryTab';

import { canJumpToLetter, getLetterBound, getLetterIndex, isContinuousView } from './viewRules';

const settings = { SortBy: [ItemSortBy.SortName], ViewMode: ViewMode.GridView } as LibraryViewSettings;

describe('isContinuousView', () => {
    it('is on for grids', () => {
        expect(isContinuousView(LibraryTab.Movies, settings, true, false)).toBe(true);
    });

    it('keeps pages for TV, lists, songs, random order and views without paging', () => {
        expect(isContinuousView(LibraryTab.Movies, settings, true, true)).toBe(false);
        expect(isContinuousView(LibraryTab.Movies, settings, false, false)).toBe(false);
        expect(isContinuousView(LibraryTab.Songs, settings, true, false)).toBe(false);
        expect(isContinuousView(LibraryTab.Movies, { ...settings, ViewMode: ViewMode.ListView }, true, false)).toBe(false);
        expect(isContinuousView(LibraryTab.Movies, { ...settings, SortBy: [ItemSortBy.Random] }, true, false)).toBe(false);
    });
});

describe('letter jumps', () => {
    it('need a name sort and a supported view', () => {
        expect(canJumpToLetter(LibraryTab.Movies, settings)).toBe(true);
        expect(canJumpToLetter(LibraryTab.Artists, settings)).toBe(false);
        expect(canJumpToLetter(LibraryTab.Movies, { ...settings, SortBy: [ItemSortBy.DateCreated] })).toBe(false);
    });

    it('find the first item in ascending order', () => {
        expect(getLetterBound('#', SortOrder.Ascending)).toBeUndefined();
        expect(getLetterBound('M', SortOrder.Ascending)).toBe('M');
        expect(getLetterIndex(319, 571, SortOrder.Ascending)).toBe(319);
        expect(getLetterIndex(571, 571, SortOrder.Ascending)).toBe(570);
    });

    it('find the first item in descending order', () => {
        expect(getLetterBound('Z', SortOrder.Descending)).toBeUndefined();
        expect(getLetterBound('M', SortOrder.Descending)).toBe('N');
        expect(getLetterBound('#', SortOrder.Descending)).toBe('A');
        expect(getLetterIndex(350, 571, SortOrder.Descending)).toBe(221);
    });
});
