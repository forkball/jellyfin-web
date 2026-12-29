import Bookmark from '@mui/icons-material/Bookmark';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import IconButton from '@mui/material/IconButton';
import React, { type FC, useCallback } from 'react';

import { ItemAction } from 'constants/itemAction';
import type { ItemDto } from 'types/base/models/item-dto';

import { useSetOnWatchlist } from './api';
import { isOnWatchlist, WatchlistText } from './watchlist';

interface WatchlistButtonProps {
    className?: string;
    item: ItemDto;
}

/** The bookmark button shown when hovering a card. */
const WatchlistButton: FC<WatchlistButtonProps> = ({ className, item }) => {
    const { mutate, isPending } = useSetOnWatchlist();
    const isOnList = isOnWatchlist(item);
    const itemId = item.Id;

    const onClick = useCallback(() => {
        if (!itemId || isPending) return;
        mutate({ itemId, isOnList: !isOnList }, {
            onError: err => console.error('[WatchlistButton] failed to update the watchlist', err)
        });
    }, [ itemId, isOnList, isPending, mutate ]);

    return (
        <IconButton
            data-action={ItemAction.None}
            className={className}
            title={isOnList ? WatchlistText.Remove : WatchlistText.Add}
            aria-pressed={isOnList}
            size='small'
            onClick={onClick}
        >
            {isOnList ? <Bookmark /> : <BookmarkBorder />}
        </IconButton>
    );
};

export default WatchlistButton;
