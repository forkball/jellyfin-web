import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { describe, expect, it } from 'vitest';

import { getLibraryName, getNavLibraries } from './libraries';

const shows = { Id: 's', Name: 'Shows', CollectionType: CollectionType.Tvshows };
const movies = { Id: 'm', Name: 'Movies', CollectionType: CollectionType.Movies };
const videos = { Id: 'v', Name: 'Music Videos', CollectionType: CollectionType.Musicvideos };

describe('getNavLibraries', () => {
    it('lists only movies and television, in that order', () => {
        expect(getNavLibraries([ videos, shows, movies ])).toEqual([ movies, shows ]);
    });
});

describe('getLibraryName', () => {
    it('renames TV libraries only', () => {
        expect([ movies, shows, videos ].map(getLibraryName)).toEqual([ 'Movies', 'Television', 'Music Videos' ]);
    });
});
