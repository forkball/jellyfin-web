import type { Api } from '@jellyfin/sdk';
import type { LibraryApiGetItemsRequest } from '@jellyfin/sdk/lib/generated-client/api/library-api';
import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { ImageType } from '@jellyfin/sdk/lib/generated-client/models/image-type';
import { ItemFields } from '@jellyfin/sdk/lib/generated-client/models/item-fields';
import { ItemFilter } from '@jellyfin/sdk/lib/generated-client/models/item-filter';
import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';
import { SortOrder } from '@jellyfin/sdk/lib/generated-client/models/sort-order';
import { getGenreApi } from '@jellyfin/sdk/lib/utils/api/genre-api';
import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api/library-api';
import { getShowApi } from '@jellyfin/sdk/lib/utils/api/show-api';
import { useQuery } from '@tanstack/react-query';

import { getNextUpCutoff } from 'custom/home/api';
import { getUserItemsKey } from 'custom/watchlist/watchlist';
import { useApi } from 'hooks/useApi';
import * as userSettings from 'scripts/settings/userSettings';
import type { ItemDto } from 'types/base/models/item-dto';

import { getContinueWatching } from './continueWatching';

const ROW_LIMIT = 20;

export interface LibraryRef {
    id: string;
    itemType: BaseItemKind;
}

const useRow = (name: string, { id, itemType }: LibraryRef, load: (api: Api, params: LibraryApiGetItemsRequest, signal: AbortSignal) => Promise<ItemDto[]>, enabled = true) => {
    const { api, user } = useApi();
    return useQuery({
        queryKey: [ ...getUserItemsKey(user?.Id), 'LibraryHome', id, name ],
        queryFn: ({ signal }) => load(api!, {
            userId: user!.Id,
            parentId: id,
            includeItemTypes: [ itemType ],
            recursive: true,
            limit: ROW_LIMIT,
            fields: [ ItemFields.PrimaryImageAspectRatio ],
            imageTypeLimit: 1,
            enableImageTypes: [ ImageType.Primary, ImageType.Backdrop ],
            enableTotalRecordCount: false
        }, signal),
        enabled: enabled && !!api && !!user?.Id
    });
};

const getItems = async (api: Api, params: LibraryApiGetItemsRequest, signal: AbortSignal) => {
    const { data } = await getLibraryApi(api).getItems(params, { signal });
    return (data.Items ?? []) as ItemDto[];
};

/** Gets what was started and not finished, the last one watched first. For shows also the episode to watch next. */
export const useContinueWatching = (library: LibraryRef) => useRow('ContinueWatching', library, async (api, params, signal) => {
    const isShows = library.itemType === BaseItemKind.Series;
    const { userId, parentId, limit, fields, imageTypeLimit, enableTotalRecordCount } = params;
    const row = { userId, parentId, limit, fields, imageTypeLimit, enableTotalRecordCount, enableImageTypes: [ ImageType.Primary, ImageType.Backdrop, ImageType.Thumb ] };
    const [ unfinished, nextUp ] = await Promise.all([
        getLibraryApi(api).getResumeItems({ ...row, includeItemTypes: [ isShows ? BaseItemKind.Episode : BaseItemKind.Movie ] }, { signal }),
        isShows ? getShowApi(api).getNextUp({
            ...row,
            nextUpDateCutoff: getNextUpCutoff(),
            enableResumable: false,
            enableRewatching: userSettings.enableRewatchingInNextUp()
        }, { signal }) : undefined
    ]);
    return getContinueWatching((unfinished.data.Items ?? []) as ItemDto[], (nextUp?.data.Items ?? []) as ItemDto[], ROW_LIMIT);
});

export const useLibraryWatchlist = (library: LibraryRef) => useRow('Watchlist', library, (api, params, signal) => getItems(api, {
    ...params,
    limit: undefined,
    filters: [ ItemFilter.Likes, ItemFilter.IsUnplayed ],
    sortBy: [ ItemSortBy.SortName ]
}, signal));

/** Gets the titles that were added last. A show also counts as new when it gets new episodes. */
export const useRecentlyAdded = (library: LibraryRef) => useRow('RecentlyAdded', library, (api, params, signal) => getItems(api, {
    ...params,
    sortBy: [ library.itemType === BaseItemKind.Series ? ItemSortBy.DateLastContentAdded : ItemSortBy.DateCreated, ItemSortBy.SortName ],
    sortOrder: [ SortOrder.Descending, SortOrder.Ascending ]
}, signal));

/** Gets the titles of a genre, the ones that were added last first. */
export const useGenreItems = (library: LibraryRef, genreId: string, enabled: boolean) => useRow(`Genre-${genreId}`, library, (api, params, signal) => getItems(api, {
    ...params,
    genreIds: [ genreId ],
    sortBy: [ ItemSortBy.DateCreated, ItemSortBy.SortName ],
    sortOrder: [ SortOrder.Descending, SortOrder.Ascending ]
}, signal), enabled);

export const useLibraryGenres = ({ id, itemType }: LibraryRef) => {
    const { api, user } = useApi();
    return useQuery({
        queryKey: [ 'LibraryHome', 'Genres', user?.Id, id ],
        queryFn: async ({ signal }) => {
            const { data } = await getGenreApi(api!).getGenres({
                userId: user!.Id,
                parentId: id,
                includeItemTypes: [ itemType ],
                sortBy: [ ItemSortBy.SortName ],
                enableTotalRecordCount: false
            }, { signal });
            return (data.Items ?? []) as ItemDto[];
        },
        enabled: !!api && !!user?.Id
    });
};
