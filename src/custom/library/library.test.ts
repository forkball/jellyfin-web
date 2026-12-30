import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { describe, expect, it } from 'vitest';

import viewsByKind from 'apps/modern/features/libraries/constants/views';
import type { ItemDto } from 'types/base/models/item-dto';

import { getPlayed, getRecentSeriesIds, sortByIds } from './recent';
import { MOVIE_VIEWS, SHOW_VIEWS } from './views';

const episode = (SeriesId: string, LastPlayedDate?: string) => ({ SeriesId, UserData: { LastPlayedDate } }) as ItemDto;

describe('library menus', () => {
    it.each([
        [ CollectionType.Movies, MOVIE_VIEWS ],
        [ CollectionType.Tvshows, SHOW_VIEWS ]
    ])('open the view they name (%s)', (type, views) => {
        expect(views.map(({ index }) => viewsByKind[type][index]?.viewType)).toEqual(views.map(({ view }) => view));
        expect(views.filter(({ isDefault }) => isDefault)).toEqual([ views[0] ]);
    });
});

describe('recently watched', () => {
    it('lists each show once, the last one watched first', () => {
        const episodes = [ episode('b', '2026-02-02'), episode('a', '2026-02-01'), episode('b', '2026-01-01'), episode('c') ];
        expect(getRecentSeriesIds(episodes, 20)).toEqual([ 'b', 'a' ]);
        expect(getRecentSeriesIds(episodes, 1)).toEqual([ 'b' ]);
    });

    it('leaves out titles that were never played', () => {
        expect(getPlayed([ episode('a'), episode('b', '2026-01-01') ])).toHaveLength(1);
    });

    it('keeps the order of the ids and skips missing items', () => {
        const items = [ { Id: 'a' }, { Id: 'b' } ] as ItemDto[];
        expect(sortByIds(items, [ 'b', 'x', 'a' ]).map(({ Id }) => Id)).toEqual([ 'b', 'a' ]);
    });
});
