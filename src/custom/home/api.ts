import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { ImageType } from '@jellyfin/sdk/lib/generated-client/models/image-type';
import { ItemFields } from '@jellyfin/sdk/lib/generated-client/models/item-fields';
import { ItemFilter } from '@jellyfin/sdk/lib/generated-client/models/item-filter';
import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';
import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';
import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api/library-api';
import { getShowApi } from '@jellyfin/sdk/lib/utils/api/show-api';
import { useQueries, useQuery } from '@tanstack/react-query';

import { getUserItemsKey } from 'custom/watchlist/watchlist';
import { useApi } from 'hooks/useApi';
import * as userSettings from 'scripts/settings/userSettings';
import type { ItemDto } from 'types/base/models/item-dto';
import { toIsoDateOnlyString } from 'utils/date';

import { getFeaturedItems } from './featured';

const FEATURED_COUNT = 6;
const FEATURED_STALE_MS = 6 * 60 * 60 * 1000;
const ROW_LIMIT = 20;

const ROW_IMAGES = {
    fields: [ ItemFields.PrimaryImageAspectRatio ],
    imageTypeLimit: 1,
    enableImageTypes: [ ImageType.Primary, ImageType.Backdrop, ImageType.Thumb ]
};

/** Gets a few random unwatched titles to feature, from one library or from all movies and shows. */
export const useFeatured = (library?: { id: string, itemType: BaseItemKind }) => {
    const { api, user } = useApi();

    // The picks are kept apart from the items so that updating an item does not pick new ones
    const { data: ids, isPending: isPicking } = useQuery({
        queryKey: [ 'Featured', user?.Id, library?.id ],
        queryFn: async ({ signal }) => {
            const { data } = await getLibraryApi(api!).getItems({
                userId: user!.Id,
                recursive: true,
                parentId: library?.id,
                includeItemTypes: library ? [ library.itemType ] : [ BaseItemKind.Movie, BaseItemKind.Series ],
                filters: [ ItemFilter.IsUnplayed ],
                imageTypes: [ ImageType.Backdrop ],
                sortBy: [ ItemSortBy.Random ],
                limit: FEATURED_COUNT,
                enableTotalRecordCount: false
            }, { signal });
            return (data.Items ?? []).flatMap(({ Id }) => Id ?? []);
        },
        staleTime: FEATURED_STALE_MS,
        refetchOnWindowFocus: false,
        enabled: !!api && !!user?.Id
    });

    const { data: items, isPending } = useQuery({
        queryKey: [ ...getUserItemsKey(user?.Id), 'Featured', ids ],
        queryFn: async ({ signal }) => {
            const { data } = await getLibraryApi(api!).getItems({
                userId: user!.Id,
                ids,
                fields: [ ItemFields.Overview, ItemFields.Genres ],
                imageTypeLimit: 1,
                enableImageTypes: [ ImageType.Primary, ImageType.Backdrop, ImageType.Logo ]
            }, { signal });
            return getFeaturedItems(ids!, (data.Items ?? []) as ItemDto[]);
        },
        enabled: !!api && !!user?.Id && !!ids?.length
    });

    return { items: items ?? [], isPending: isPicking || (!!ids?.length && isPending) };
};

export const useContinueWatching = () => {
    const { api, user } = useApi();
    return useQuery({
        queryKey: [ ...getUserItemsKey(user?.Id), 'ContinueWatching' ],
        queryFn: async ({ signal }) => {
            const { data } = await getLibraryApi(api!).getResumeItems({
                ...ROW_IMAGES,
                userId: user!.Id,
                limit: ROW_LIMIT,
                mediaTypes: [ MediaType.Video ],
                enableTotalRecordCount: false
            }, { signal });
            return (data.Items ?? []) as ItemDto[];
        },
        enabled: !!api && !!user?.Id
    });
};

/** The next episode of a show that was last watched before this date is left out. */
export const getNextUpCutoff = () => {
    const oldest = new Date();
    oldest.setDate(oldest.getDate() - userSettings.maxDaysForNextUp());
    return toIsoDateOnlyString(oldest);
};

export const useNextUp = () => {
    const { api, user } = useApi();
    return useQuery({
        queryKey: [ ...getUserItemsKey(user?.Id), 'NextUp' ],
        queryFn: async ({ signal }) => {
            const { data } = await getShowApi(api!).getNextUp({
                ...ROW_IMAGES,
                userId: user!.Id,
                limit: ROW_LIMIT,
                nextUpDateCutoff: getNextUpCutoff(),
                enableResumable: false,
                enableRewatching: userSettings.enableRewatchingInNextUp(),
                enableTotalRecordCount: false
            }, { signal });
            return (data.Items ?? []) as ItemDto[];
        },
        enabled: !!api && !!user?.Id
    });
};

/** Gets the newest items of each library, in the order of the libraries. */
export const useLatest = (libraries: BaseItemDto[]) => {
    const { api, user } = useApi();
    return useQueries({
        queries: libraries.map(library => ({
            queryKey: [ ...getUserItemsKey(user?.Id), 'Latest', library.Id ],
            queryFn: async ({ signal }: { signal: AbortSignal }) => {
                const { data } = await getLibraryApi(api!).getLatestMedia({
                    ...ROW_IMAGES,
                    userId: user!.Id,
                    parentId: library.Id,
                    limit: ROW_LIMIT
                }, { signal });
                return data as ItemDto[];
            },
            enabled: !!api && !!user?.Id
        }))
    });
};
