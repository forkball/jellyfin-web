import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { describe, expect, it } from 'vitest';

import type { ItemDto } from 'types/base/models/item-dto';

import { canAddToWatchlist, isOnWatchlist, splitByWatched } from './watchlist';

const getItem = (Type: BaseItemKind, UserData?: object) => ({ Type, UserData }) as ItemDto;

describe('watchlist', () => {
    it('accepts movies and shows only', () => {
        expect(canAddToWatchlist(getItem(BaseItemKind.Movie, {}))).toBe(true);
        expect(canAddToWatchlist(getItem(BaseItemKind.Series, {}))).toBe(true);
        expect(canAddToWatchlist(getItem(BaseItemKind.Episode, {}))).toBe(false);
        expect(canAddToWatchlist(getItem(BaseItemKind.Movie))).toBe(false);
    });

    it('only counts an explicit like', () => {
        expect(isOnWatchlist(getItem(BaseItemKind.Movie, { Likes: true }))).toBe(true);
        expect(isOnWatchlist(getItem(BaseItemKind.Movie, { Likes: false }))).toBe(false);
        expect(isOnWatchlist(getItem(BaseItemKind.Movie, { Likes: null }))).toBe(false);
        expect(isOnWatchlist(getItem(BaseItemKind.Movie, { IsFavorite: true }))).toBe(false);
    });

    it('separates watched items and keeps their order', () => {
        const a = getItem(BaseItemKind.Movie, { Played: false });
        const b = getItem(BaseItemKind.Movie, { Played: true });
        const c = getItem(BaseItemKind.Series, {});
        expect(splitByWatched([ a, b, c ])).toEqual({ toWatch: [ a, c ], watched: [ b ] });
    });
});
