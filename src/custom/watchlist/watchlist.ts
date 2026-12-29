import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';

import type { ItemDto } from 'types/base/models/item-dto';

// Kept here instead of in the shared translation files to avoid conflicts with upstream changes
export const WatchlistText = {
    Title: 'Watchlist',
    Add: 'Add to watchlist',
    Remove: 'Remove from watchlist',
    Watched: 'Watched',
    EmptyTitle: 'Nothing on your watchlist yet',
    Empty: 'Use the bookmark button on a movie or show to add it here.',
    AllWatched: 'You have watched everything on your list.',
    Error: 'Your watchlist could not be loaded.'
};

export const WATCHLIST_PATH = '/watchlist';

export const WATCHLIST_ITEM_TYPES: BaseItemKind[] = [ BaseItemKind.Movie, BaseItemKind.Series ];

/** The query key prefix of all items of a user. Invalidating it refreshes every library view. */
export const getUserItemsKey = (userId: string | undefined) => [ 'User', userId, 'Items' ];

export const canAddToWatchlist = (item: ItemDto) => (
    !!item.UserData && WATCHLIST_ITEM_TYPES.some(type => type === item.Type)
);

/** The watchlist is stored as Jellyfin's "like" rating, which has no other button in this app. */
export const isOnWatchlist = (item: ItemDto) => item.UserData?.Likes === true;

export const splitByWatched = (items: ItemDto[]) => ({
    toWatch: items.filter(item => !item.UserData?.Played),
    watched: items.filter(item => item.UserData?.Played)
});
