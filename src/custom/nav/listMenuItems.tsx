import Bookmark from '@mui/icons-material/Bookmark';
import Favorite from '@mui/icons-material/Favorite';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import React from 'react';
import { Link } from 'react-router-dom';

import { WATCHLIST_PATH, WatchlistText } from 'custom/watchlist/watchlist';
import globalize from 'lib/globalize';

/** User menu links to the user's own lists. An array, because MUI menus do not accept fragments. */
export const getListMenuItems = (onClick: () => void) => [
    <MenuItem key='watchlist' component={Link} to={WATCHLIST_PATH} onClick={onClick}>
        <ListItemIcon><Bookmark /></ListItemIcon>
        <ListItemText>{WatchlistText.Title}</ListItemText>
    </MenuItem>,
    <MenuItem key='favorites' component={Link} to='/home?tab=1' onClick={onClick}>
        <ListItemIcon><Favorite /></ListItemIcon>
        <ListItemText>{globalize.translate('Favorites')}</ListItemText>
    </MenuItem>
];
