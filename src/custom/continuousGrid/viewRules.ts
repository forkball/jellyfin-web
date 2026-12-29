import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';
import { SortOrder } from '@jellyfin/sdk/lib/generated-client/models/sort-order';

import { type LibraryViewSettings, ViewMode } from 'types/library';
import { LibraryTab } from 'types/libraryTab';

/** Views whose items come from the endpoint that can count the names before a letter. */
const LETTER_JUMP_VIEWS: LibraryTab[] = [
    LibraryTab.Albums,
    LibraryTab.Books,
    LibraryTab.Collections,
    LibraryTab.Movies,
    LibraryTab.MusicVideos,
    LibraryTab.Playlists,
    LibraryTab.Series,
    LibraryTab.Videos
];

/**
 * True if a view should scroll continuously instead of using page buttons. Songs play "all from
 * here" using the rendered items, and every random request has a new order, so both keep pages.
 */
export const isContinuousView = (
    viewType: LibraryTab | undefined,
    settings: LibraryViewSettings,
    isPaginationEnabled: boolean,
    isTv: boolean
) => (
    isPaginationEnabled
    && !isTv
    && viewType !== LibraryTab.Songs
    && settings.ViewMode === ViewMode.GridView
    && !settings.SortBy.includes(ItemSortBy.Random)
);

/** True if picking a letter can scroll to it. Otherwise the letter filters the items, as before. */
export const canJumpToLetter = (viewType: LibraryTab | undefined, settings: LibraryViewSettings) => (
    !!viewType
    && LETTER_JUMP_VIEWS.includes(viewType)
    && settings.SortBy[0] === ItemSortBy.SortName
);

/**
 * Describes the index of the first item for a letter as a count of names on one side of a bound.
 * Without a bound the letter is at the very start.
 */
export const getLetterBound = (letter: string, sortOrder: SortOrder): string | undefined => {
    if (sortOrder !== SortOrder.Descending) return letter === '#' ? undefined : letter;
    if (letter === '#') return 'A';
    return letter === 'Z' ? undefined : String.fromCharCode(letter.charCodeAt(0) + 1);
};

export const getLetterIndex = (namesBeforeBound: number, total: number, sortOrder: SortOrder) => {
    const index = sortOrder === SortOrder.Descending ? total - namesBeforeBound : namesBeforeBound;
    return Math.min(Math.max(0, index), Math.max(0, total - 1));
};
