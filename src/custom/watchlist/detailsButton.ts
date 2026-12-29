import { ServerConnections } from 'lib/jellyfin-apiclient';
import type { ItemDto } from 'types/base/models/item-dto';
import { queryClient } from 'utils/query/queryClient';

import { setOnWatchlist } from './api';
import { canAddToWatchlist, getUserItemsKey, isOnWatchlist, WatchlistText } from './watchlist';

const render = (button: HTMLButtonElement, isOnList: boolean) => {
    button.title = isOnList ? WatchlistText.Remove : WatchlistText.Add;
    button.setAttribute('aria-pressed', String(isOnList));
    const icon = button.querySelector('.material-icons');
    icon?.classList.toggle('bookmark', isOnList);
    icon?.classList.toggle('bookmark_border', !isOnList);
};

/** Connects the bookmark button on the (non-React) details page to an item. */
export const setWatchlistItem = (page: HTMLElement, item: ItemDto) => {
    const button = page.querySelector<HTMLButtonElement>('.btnWatchlist');
    if (!button) return;

    const isAvailable = canAddToWatchlist(item);
    button.classList.toggle('hide', !isAvailable);
    button.onclick = null;
    if (!isAvailable) return;

    let isOnList = isOnWatchlist(item);
    render(button, isOnList);

    button.onclick = async () => {
        if (!item.Id || !item.ServerId) return;
        const userId = ServerConnections.getApiClient(item.ServerId)?.getCurrentUserId();
        const api = ServerConnections.getApi(item.ServerId);
        if (!api || !userId) return;

        button.disabled = true;
        try {
            await setOnWatchlist(api, userId, item.Id, !isOnList);
            isOnList = !isOnList;
            render(button, isOnList);
            void queryClient.invalidateQueries({ queryKey: getUserItemsKey(userId) });
        } catch (err) {
            console.error('[watchlist] failed to update the watchlist', err);
        } finally {
            button.disabled = false;
        }
    };
};
