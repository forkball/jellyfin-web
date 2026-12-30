import Box from '@mui/material/Box';
import React, { useEffect, useMemo } from 'react';

import { clearBackdrop } from 'components/backdrop/backdrop';
import Loading from 'components/loading/LoadingComponent';
import Page from 'components/Page';
import { appRouter } from 'components/router/appRouter';
import { getLibraryName } from 'custom/nav/libraries';
import { useWatchlist } from 'custom/watchlist/api';
import { splitByWatched, WATCHLIST_PATH, WatchlistText } from 'custom/watchlist/watchlist';
import { useUserViews } from 'hooks/api/useUserViews';
import { useApi } from 'hooks/useApi';
import globalize from 'lib/globalize';
import * as userSettings from 'scripts/settings/userSettings';

import { useContinueWatching, useFeatured, useLatest, useNextUp } from './api';
import Hero from './Hero';
import Row from './Row';
import { getLatestCardOptions, getLatestLibraries, getWideCardOptions, POSTER_CARD_OPTIONS } from './rows';

const HomeContent = () => {
    const { user } = useApi();
    const { data: views } = useUserViews({ userId: user?.Id });
    const featured = useFeatured();
    const continueWatching = useContinueWatching();
    const watchlist = useWatchlist();
    const nextUp = useNextUp();

    const libraries = useMemo(() => (
        getLatestLibraries(views?.Items ?? [], user?.Configuration?.LatestItemsExcludes ?? [])
    ), [ user?.Configuration?.LatestItemsExcludes, views?.Items ]);
    const latest = useLatest(libraries);

    // Show the first rows together, so that they do not push each other down while loading
    if (featured.isPending || continueWatching.isPending || watchlist.isPending || nextUp.isPending) {
        return <Loading />;
    }

    const wideCardOptions = getWideCardOptions(userSettings.useEpisodeImagesInNextUpAndResume());

    return (
        <>
            <Hero items={featured.items} />
            <Box sx={{ marginTop: featured.items.length ? 0 : 3 }}>
                <Row
                    title={globalize.translate('HeaderContinueWatching')}
                    items={continueWatching.data}
                    cardOptions={wideCardOptions}
                />
                <Row
                    title={WatchlistText.Title}
                    url={`#${WATCHLIST_PATH}`}
                    items={splitByWatched(watchlist.data ?? []).toWatch}
                    cardOptions={POSTER_CARD_OPTIONS}
                />
                <Row
                    title={globalize.translate('NextUp')}
                    items={nextUp.data}
                    cardOptions={wideCardOptions}
                />
                {libraries.map((library, i) => (
                    <Row
                        key={library.Id}
                        title={globalize.translate('LatestFromLibrary', getLibraryName(library))}
                        url={appRouter.getRouteUrl(library, { context: library.CollectionType })}
                        items={latest[i]?.data}
                        cardOptions={getLatestCardOptions(library.CollectionType)}
                    />
                ))}
            </Box>
        </>
    );
};

const HomePage = () => {
    useEffect(() => {
        clearBackdrop();
    }, []);

    return (
        <Page
            id='indexPage'
            className='mainAnimatedPage homePage libraryPage allLibraryPage noSecondaryNavPage'
            isBackButtonEnabled={false}
        >
            <Box className='padded-bottom-page'>
                <HomeContent />
            </Box>
        </Page>
    );
};

export default HomePage;
