import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import Box from '@mui/material/Box';
import React, { type FC, useEffect, useMemo } from 'react';

import { clearBackdrop } from 'components/backdrop/backdrop';
import Loading from 'components/loading/LoadingComponent';
import { appRouter } from 'components/router/appRouter';
import { useFeatured } from 'custom/home/api';
import Hero from 'custom/home/Hero';
import LazyRow, { useLazyRow } from 'custom/home/LazyRow';
import Row from 'custom/home/Row';
import { getWideCardOptions, POSTER_CARD_OPTIONS } from 'custom/home/rows';
import { WATCHLIST_PATH, WatchlistText } from 'custom/watchlist/watchlist';
import globalize from 'lib/globalize';
import * as userSettings from 'scripts/settings/userSettings';
import type { ItemDto } from 'types/base/models/item-dto';

import { type LibraryRef, useContinueWatching, useGenreItems, useLibraryGenres, useLibraryWatchlist, useRecentlyAdded } from './api';

import './libraryHome.scss';

const RECENTLY_ADDED = 'Recently added';

interface GenreRowProps {
    library: LibraryRef;
    collectionType: CollectionType;
    genre: ItemDto;
}

const GenreRow: FC<GenreRowProps> = ({ library, collectionType, genre }) => {
    const { rowRef, isNear } = useLazyRow();
    const { data: items, isPending } = useGenreItems(library, genre.Id ?? '', isNear);

    return (
        <LazyRow
            rowRef={rowRef}
            isPending={isPending}
            title={genre.Name ?? ''}
            url={appRouter.getRouteUrl(genre, { context: collectionType, parentId: library.id })}
            items={items}
            cardOptions={POSTER_CARD_OPTIONS}
        />
    );
};

interface LibraryHomeProps {
    parentId: string;
    collectionType: CollectionType;
}

/** The first page of the movie and TV libraries. */
const LibraryHome: FC<LibraryHomeProps> = ({ parentId, collectionType }) => {
    const library = useMemo<LibraryRef>(() => ({
        id: parentId,
        itemType: collectionType === CollectionType.Tvshows ? BaseItemKind.Series : BaseItemKind.Movie
    }), [ collectionType, parentId ]);

    const featured = useFeatured(library);
    const continueWatching = useContinueWatching(library);
    const watchlist = useLibraryWatchlist(library);
    const recentlyAdded = useRecentlyAdded(library);
    const { data: genres } = useLibraryGenres(library);

    useEffect(() => {
        clearBackdrop();
    }, []);

    if (featured.isPending) return <Loading />;

    // Each row waits for the ones above it, so that they do not push each other down while loading
    const isWatchlistReady = !continueWatching.isPending && !watchlist.isPending;
    const isRecentlyAddedReady = isWatchlistReady && !recentlyAdded.isPending;

    return (
        <Box className='libraryHome padded-bottom-page'>
            <Hero items={featured.items} />
            <Row
                title={globalize.translate('HeaderContinueWatching')}
                items={continueWatching.data}
                cardOptions={getWideCardOptions(userSettings.useEpisodeImagesInNextUpAndResume())}
            />
            <Row
                title={WatchlistText.Title}
                url={`#${WATCHLIST_PATH}`}
                items={isWatchlistReady ? watchlist.data : undefined}
                cardOptions={POSTER_CARD_OPTIONS}
            />
            <Row title={RECENTLY_ADDED} items={isRecentlyAddedReady ? recentlyAdded.data : undefined} cardOptions={POSTER_CARD_OPTIONS} />
            {isRecentlyAddedReady && genres?.map(genre => (
                <GenreRow key={genre.Id} library={library} collectionType={collectionType} genre={genre} />
            ))}
        </Box>
    );
};

export default LibraryHome;
