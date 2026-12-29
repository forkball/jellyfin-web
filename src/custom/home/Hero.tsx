import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { ImageType } from '@jellyfin/sdk/lib/generated-client/models/image-type';
import { getImageApi } from '@jellyfin/sdk/lib/utils/api/image-api';
import Bookmark from '@mui/icons-material/Bookmark';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import Pause from '@mui/icons-material/Pause';
import PlayArrow from '@mui/icons-material/PlayArrow';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import React, { type FC, useCallback, useEffect, useMemo, useState } from 'react';

import { playbackManager } from 'components/playback/playbackmanager';
import { appRouter } from 'components/router/appRouter';
import { useSetOnWatchlist } from 'custom/watchlist/api';
import { isOnWatchlist, WatchlistText } from 'custom/watchlist/watchlist';
import { useApi } from 'hooks/useApi';
import globalize from 'lib/globalize';
import type { ItemDto } from 'types/base/models/item-dto';

import { getBackdropWidth, getNextIndex } from './featured';

import './hero.scss';

const ROTATE_MS = 10000;
const TICKS_PER_MINUTE = 600000000;
const IMAGE_QUALITY = 96;

const getMeta = (item: ItemDto) => [
    item.ProductionYear,
    item.Type === BaseItemKind.Movie && item.RunTimeTicks ? `${Math.round(item.RunTimeTicks / TICKS_PER_MINUTE)} min` : undefined,
    item.OfficialRating,
    item.CommunityRating ? `★ ${item.CommunityRating.toFixed(1)}` : undefined,
    item.Genres?.slice(0, 3).join(', ')
].filter(Boolean).join('  ·  ');

interface HeroProps {
    items: ItemDto[];
}

/** Features one title at a time with its artwork. */
const Hero: FC<HeroProps> = ({ items }) => {
    const { api } = useApi();
    const { mutate: setOnWatchlist, isPending: isSaving } = useSetOnWatchlist();
    const isMotionReduced = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });

    const [ selectedIndex, setSelectedIndex ] = useState(0);
    const [ isPaused, setIsPaused ] = useState(false);
    const [ isActive, setIsActive ] = useState(false);
    // Items can disappear, such as when one is marked as watched
    const index = Math.min(selectedIndex, Math.max(0, items.length - 1));
    const item = items.at(index);
    const isRotating = items.length > 1 && !isPaused && !isMotionReduced;

    const backdropWidth = useMemo(() => getBackdropWidth(window.innerWidth, window.devicePixelRatio || 1), []);
    const getImageUrl = useCallback((target: ItemDto | undefined, type: ImageType, tag: string | null | undefined, fillWidth: number) => (
        api && target?.Id && tag ?
            getImageApi(api).getItemImageUrlById(target.Id, type, { fillWidth, quality: IMAGE_QUALITY, tag }) :
            undefined
    ), [ api ]);
    const getBackdropUrl = useCallback((target: ItemDto | undefined) => (
        getImageUrl(target, ImageType.Backdrop, target?.BackdropImageTags?.[0], backdropWidth)
    ), [ backdropWidth, getImageUrl ]);

    // Wait while someone is using the buttons, and load the next image before it is needed
    useEffect(() => {
        if (!isRotating || isActive) return;
        const next = getNextIndex(index, items.length);
        const url = getBackdropUrl(items[next]);
        if (url) new Image().src = url;
        const timer = setTimeout(() => setSelectedIndex(next), ROTATE_MS);
        return () => clearTimeout(timer);
    }, [ getBackdropUrl, index, isActive, isRotating, items ]);

    const onActive = useCallback(() => setIsActive(true), []);
    const onInactive = useCallback(() => setIsActive(false), []);
    const onTogglePause = useCallback(() => setIsPaused(paused => !paused), []);
    const onSelect = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
        setSelectedIndex(Number(event.currentTarget.dataset.index));
    }, []);

    const onPlay = useCallback(() => {
        if (!item?.Id) return;
        playbackManager.play({
            ids: [ item.Id ],
            serverId: item.ServerId,
            startPositionTicks: item.UserData?.PlaybackPositionTicks ?? 0
        }).catch((err: unknown) => console.error('[Hero] failed to play', err));
    }, [ item ]);

    const isOnList = !!item && isOnWatchlist(item);
    const onToggleWatchlist = useCallback(() => {
        if (item?.Id && !isSaving) setOnWatchlist({ itemId: item.Id, isOnList: !isOnList });
    }, [ isOnList, isSaving, item?.Id, setOnWatchlist ]);

    if (!item) return null;

    const logoUrl = getImageUrl(item, ImageType.Logo, item.ImageTags?.Logo, 480);
    const isInProgress = !!item.UserData?.PlaybackPositionTicks;

    return (
        <section className='homeHero' aria-label='Featured'>
            <img key={item.Id} className='homeHero-image' src={getBackdropUrl(item)} alt='' />
            <div className='homeHero-shade' />

            <div
                className='homeHero-content padded-left padded-right'
                onMouseEnter={onActive}
                onMouseLeave={onInactive}
                onFocus={onActive}
                onBlur={onInactive}
            >
                <Typography variant='h1' sx={{ fontSize: { xs: '2.2rem', md: '3.2rem' }, fontWeight: 700, margin: 0 }}>
                    {logoUrl ? <img key={logoUrl} className='homeHero-logo' src={logoUrl} alt={item.Name ?? ''} /> : item.Name}
                </Typography>
                <Typography sx={{ marginTop: 2 }}>{getMeta(item)}</Typography>
                {item.Overview && (
                    <Typography className='homeHero-overview' sx={{ marginTop: 1 }}>{item.Overview}</Typography>
                )}

                <Stack direction='row' spacing={1.5} useFlexGap sx={{ marginTop: 3, flexWrap: 'wrap' }}>
                    <Button
                        variant='contained'
                        size='large'
                        startIcon={<PlayArrow />}
                        onClick={onPlay}
                        sx={{ 'color': '#111', 'backgroundColor': '#fff', '&:hover': { backgroundColor: '#ddd' } }}
                    >
                        {globalize.translate(isInProgress ? 'ButtonResume' : 'Play')}
                    </Button>
                    <Button
                        variant='outlined'
                        color='inherit'
                        size='large'
                        startIcon={<InfoOutlined />}
                        href={appRouter.getRouteUrl(item)}
                    >
                        {globalize.translate('ButtonInfo')}
                    </Button>
                    <IconButton
                        color='inherit'
                        size='large'
                        title={isOnList ? WatchlistText.Remove : WatchlistText.Add}
                        aria-pressed={isOnList}
                        onClick={onToggleWatchlist}
                    >
                        {isOnList ? <Bookmark /> : <BookmarkBorder />}
                    </IconButton>
                </Stack>
            </div>

            {items.length > 1 && (
                <div className='homeHero-picker padded-left padded-right'>
                    {!isMotionReduced && (
                        <IconButton
                            size='small'
                            title={globalize.translate(isPaused ? 'Play' : 'ButtonPause')}
                            onClick={onTogglePause}
                            sx={{ color: '#fff' }}
                        >
                            {isPaused ? <PlayArrow fontSize='small' /> : <Pause fontSize='small' />}
                        </IconButton>
                    )}
                    {items.map((option, i) => (
                        <button
                            key={option.Id}
                            type='button'
                            className='homeHero-dot'
                            data-index={i}
                            title={option.Name ?? undefined}
                            aria-current={i === index}
                            onClick={onSelect}
                        />
                    ))}
                </div>
            )}
        </section>
    );
};

export default Hero;
