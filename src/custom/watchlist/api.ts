import type { Api } from '@jellyfin/sdk';
import { ImageType } from '@jellyfin/sdk/lib/generated-client/models/image-type';
import { ItemFields } from '@jellyfin/sdk/lib/generated-client/models/item-fields';
import { ItemFilter } from '@jellyfin/sdk/lib/generated-client/models/item-filter';
import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';
import { SortOrder } from '@jellyfin/sdk/lib/generated-client/models/sort-order';
import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api/library-api';
import { getUserDataApi } from '@jellyfin/sdk/lib/utils/api/user-data-api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useApi } from 'hooks/useApi';
import type { ItemDto } from 'types/base/models/item-dto';

import { getUserItemsKey, WATCHLIST_ITEM_TYPES } from './watchlist';

export const setOnWatchlist = async (api: Api, userId: string, itemId: string, isOnList: boolean) => {
    // Remove the rating instead of setting it to false, which would mean a dislike
    const { data } = isOnList ?
        await getUserDataApi(api).updateUserItemRating({ userId, itemId, likes: true }) :
        await getUserDataApi(api).deleteUserItemRating({ userId, itemId });
    return data;
};

export const useSetOnWatchlist = () => {
    const { api, user } = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ itemId, isOnList }: { itemId: string, isOnList: boolean }) => {
            if (!api || !user?.Id) throw new Error('Not signed in');
            return setOnWatchlist(api, user.Id, itemId, isOnList);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getUserItemsKey(user?.Id) })
    });
};

export const useWatchlist = () => {
    const { api, user } = useApi();
    return useQuery({
        queryKey: [ ...getUserItemsKey(user?.Id), 'Watchlist' ],
        queryFn: async ({ signal }) => {
            const { data } = await getLibraryApi(api!).getItems({
                userId: user!.Id,
                recursive: true,
                filters: [ ItemFilter.Likes ],
                includeItemTypes: WATCHLIST_ITEM_TYPES,
                sortBy: [ ItemSortBy.SortName ],
                sortOrder: [ SortOrder.Ascending ],
                fields: [ ItemFields.PrimaryImageAspectRatio ],
                enableImageTypes: [ ImageType.Primary, ImageType.Backdrop ],
                imageTypeLimit: 1
            }, { signal });
            return (data.Items ?? []) as ItemDto[];
        },
        enabled: !!api && !!user?.Id
    });
};
