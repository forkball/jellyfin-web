import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { describe, expect, it } from 'vitest';

import { CardShape } from 'components/cardbuilder/utils/shape';

import { getLatestCardOptions, getLatestLibraries, getWideCardOptions } from './rows';

describe('getLatestLibraries', () => {
    it('skips excluded and unsuitable libraries and keeps the order', () => {
        const libraries = [
            { Id: 'shows', CollectionType: CollectionType.Tvshows },
            { Id: 'lists', CollectionType: CollectionType.Playlists },
            { Id: 'hidden', CollectionType: CollectionType.Movies },
            { Id: 'movies', CollectionType: CollectionType.Movies },
            { Id: 'mixed' }
        ];
        expect(getLatestLibraries(libraries, [ 'hidden' ]).map(({ Id }) => Id)).toEqual([ 'shows', 'movies', 'mixed' ]);
    });
});

describe('card options', () => {
    it('use posters for movies and shows, and wide cards otherwise', () => {
        expect(getLatestCardOptions(CollectionType.Movies).shape).toBe(CardShape.PortraitOverflow);
        expect(getLatestCardOptions(CollectionType.Tvshows).shape).toBe(CardShape.PortraitOverflow);
        expect(getLatestCardOptions(CollectionType.Musicvideos).shape).toBe(CardShape.BackdropOverflow);
    });

    it('follow the episode image setting', () => {
        expect(getWideCardOptions(true).inheritThumb).toBe(false);
        expect(getWideCardOptions(false).inheritThumb).toBe(true);
    });
});
