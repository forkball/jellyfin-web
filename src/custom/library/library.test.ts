import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { describe, expect, it } from 'vitest';

import viewsByKind from 'apps/modern/features/libraries/constants/views';
import type { ItemDto } from 'types/base/models/item-dto';

import { getContinueWatching } from './continueWatching';
import { MOVIE_VIEWS, SHOW_VIEWS } from './views';

const item = (Id: string, SeriesId?: string) => ({ Id, SeriesId }) as ItemDto;

describe('library menus', () => {
    it.each([
        [ CollectionType.Movies, MOVIE_VIEWS ],
        [ CollectionType.Tvshows, SHOW_VIEWS ]
    ])('open the view they name (%s)', (type, views) => {
        expect(views.map(({ index }) => viewsByKind[type][index]?.viewType)).toEqual(views.map(({ view }) => view));
        expect(views.filter(({ isDefault }) => isDefault)).toEqual([ views[0] ]);
    });
});

describe('continue watching', () => {
    it('lists each show once, with the unfinished episode before the next one', () => {
        const items = getContinueWatching([ item('b2', 'b') ], [ item('b3', 'b'), item('a1', 'a') ], 20);
        expect(items.map(({ Id }) => Id)).toEqual([ 'b2', 'a1' ]);
    });

    it('keeps every movie, up to the limit', () => {
        expect(getContinueWatching([ item('m1'), item('m2'), item('m3') ], [], 2)).toHaveLength(2);
    });
});
