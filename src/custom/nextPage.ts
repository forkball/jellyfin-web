import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';

import type { LibraryViewSettings } from 'types/library';

/** Gets the settings for the page after the current one, or undefined if there is nothing to preload. */
export const getNextPageSettings = (
    settings: LibraryViewSettings,
    pageSize: number,
    total: number
): LibraryViewSettings | undefined => {
    const nextIndex = (settings.StartIndex ?? 0) + pageSize;
    if (pageSize <= 0 || nextIndex >= total) return undefined;
    // Every random request has a new order, so there is no "next" page to preload
    if (settings.SortBy.includes(ItemSortBy.Random)) return undefined;
    return { ...settings, StartIndex: nextIndex };
};
