import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { type FC, useMemo } from 'react';

import Cards from 'components/cardbuilder/Card/Cards';
import { CardShape } from 'components/cardbuilder/utils/shape';
import Loading from 'components/loading/LoadingComponent';
import Page from 'components/Page';
import ItemsContainer from 'elements/emby-itemscontainer/ItemsContainer';
import { useApi } from 'hooks/useApi';
import type { ItemDto } from 'types/base/models/item-dto';
import type { CardOptions } from 'types/cardOptions';

import 'custom/emptyState.scss';
import { useWatchlist } from './api';
import { getUserItemsKey, splitByWatched, WatchlistText } from './watchlist';

interface WatchlistSectionProps {
    title: string;
    items: ItemDto[];
}

const WatchlistSection: FC<WatchlistSectionProps> = ({ title, items }) => {
    const { user, __legacyApiClient__ } = useApi();
    const queryKey = useMemo(() => getUserItemsKey(user?.Id), [ user?.Id ]);
    const serverId = __legacyApiClient__?.serverId();
    const cardOptions = useMemo<CardOptions>(() => ({
        shape: CardShape.Portrait,
        showTitle: true,
        showYear: true,
        centerText: true,
        coverImage: true,
        overlayPlayButton: true,
        queryKey,
        serverId
    }), [ queryKey, serverId ]);

    return (
        <Box component='section' className='verticalSection'>
            <Typography variant='h2' className='padded-left padded-right' sx={{ marginTop: 3, marginBottom: 1 }}>
                {title}
            </Typography>
            <ItemsContainer className='padded-left padded-right vertical-wrap' queryKey={queryKey}>
                <Cards items={items} cardOptions={cardOptions} />
            </ItemsContainer>
        </Box>
    );
};

const Message: FC<{ text: string }> = ({ text }) => (
    <Typography className='padded-left padded-right' sx={{ marginY: 4 }}>{text}</Typography>
);

const EmptyState = () => (
    <div className='emptyState'>
        <span className='material-icons bookmark_border emptyState-icon' aria-hidden='true' />
        <h2>{WatchlistText.EmptyTitle}</h2>
        <p>{WatchlistText.Empty}</p>
    </div>
);

const WatchlistContent = () => {
    const { data: items, isPending, isError } = useWatchlist();

    if (isPending) return <Loading />;
    if (isError) return <Message text={WatchlistText.Error} />;
    if (!items?.length) return <EmptyState />;

    const { toWatch, watched } = splitByWatched(items);
    return (
        <>
            {toWatch.length > 0 ?
                <WatchlistSection title={WatchlistText.Title} items={toWatch} /> :
                <Message text={WatchlistText.AllWatched} />}
            {watched.length > 0 && <WatchlistSection title={WatchlistText.Watched} items={watched} />}
        </>
    );
};

const WatchlistPage = () => (
    <Page
        id='watchlistPage'
        className='mainAnimatedPage libraryPage allLibraryPage noSecondaryNavPage'
        title={WatchlistText.Title}
    >
        <Box className='padded-bottom-page'>
            <WatchlistContent />
        </Box>
    </Page>
);

export default WatchlistPage;
