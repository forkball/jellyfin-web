import type { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useApi } from 'hooks/useApi';
import { getItemsViewByTypeQuery } from 'hooks/useFetchItems';
import { useUserSettings } from 'hooks/useUserSettings';
import type { LibraryViewSettings, ParentId } from 'types/library';
import type { LibraryTab } from 'types/libraryTab';

import { getNextPageSettings } from './nextPage';

interface PrefetchOptions {
    /** False until the current page has loaded, so preloading never competes with it. */
    enabled: boolean;
    viewType: LibraryTab | undefined;
    parentId: ParentId;
    itemType: BaseItemKind[] | undefined;
    settings: LibraryViewSettings;
    total: number;
}

/** Loads the next library page in the background so that moving to it is immediate. */
export const usePrefetchNextPage = ({ enabled, viewType, parentId, itemType, settings, total }: PrefetchOptions) => {
    const currentApi = useApi();
    const queryClient = useQueryClient();
    const { libraryPageSize } = useUserSettings();

    useEffect(() => {
        if (!enabled || !viewType || !currentApi.api || !currentApi.user?.Id) return;

        const nextSettings = getNextPageSettings(settings, libraryPageSize, total);
        if (!nextSettings) return;

        void queryClient.prefetchQuery(
            getItemsViewByTypeQuery(currentApi, viewType, parentId, itemType, nextSettings)
        );
    }, [ enabled, viewType, parentId, itemType, settings, total, currentApi, libraryPageSize, queryClient ]);
};
