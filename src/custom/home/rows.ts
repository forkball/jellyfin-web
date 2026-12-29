import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';

import { CardShape } from 'components/cardbuilder/utils/shape';
import type { CardOptions } from 'types/cardOptions';

const EXCLUDED_LIBRARY_TYPES: (CollectionType | undefined | null)[] = [
    CollectionType.Boxsets,
    CollectionType.Folders,
    CollectionType.Livetv,
    CollectionType.Playlists
];

/** Gets the libraries that have a "recently added" row, honoring the user's exclusions. */
export const getLatestLibraries = (libraries: BaseItemDto[], excludedIds: string[]) => (
    libraries.filter(({ Id, CollectionType: type }) => (
        !!Id && !excludedIds.includes(Id) && !EXCLUDED_LIBRARY_TYPES.includes(type)
    ))
);

const COMMON: CardOptions = {
    showTitle: true,
    centerText: true,
    coverImage: true,
    overlayPlayButton: true,
    context: undefined
};

/** Wide cards for things to continue, which are recognized by their scene. */
export const getWideCardOptions = (useEpisodeImages: boolean): CardOptions => ({
    ...COMMON,
    shape: CardShape.BackdropOverflow,
    preferThumb: true,
    inheritThumb: !useEpisodeImages,
    showParentTitle: true,
    lines: 2
});

export const POSTER_CARD_OPTIONS: CardOptions = {
    ...COMMON,
    shape: CardShape.PortraitOverflow,
    showYear: true
};

export const getLatestCardOptions = (type: CollectionType | undefined | null): CardOptions => {
    switch (type) {
        case CollectionType.Movies:
        case CollectionType.Books:
            return POSTER_CARD_OPTIONS;
        case CollectionType.Tvshows:
            return { ...POSTER_CARD_OPTIONS, preferParentPoster: true, showParentTitle: true, showChildCountIndicator: true, lines: 2 };
        case CollectionType.Music:
            return { ...COMMON, shape: CardShape.SquareOverflow, showParentTitle: true, lines: 2 };
        default:
            return { ...COMMON, shape: CardShape.BackdropOverflow, preferThumb: true, showParentTitle: true, lines: 2 };
    }
};
