import type { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api/library-api';
import { useCallback, useRef } from 'react';

import { useApi } from 'hooks/useApi';
import type { LibraryViewSettings, ParentId } from 'types/library';
import type { LibraryTab } from 'types/libraryTab';
import { getFiltersQuery } from 'utils/items';

import { getLetterBound, getLetterIndex } from './viewRules';

interface LetterJumpOptions {
    viewType: LibraryTab;
    parentId: ParentId;
    itemType: BaseItemKind[] | undefined;
    settings: LibraryViewSettings;
    total: number;
    scrollToIndex: (index: number) => void;
}

/** Returns a function that scrolls to the first item for a letter. */
export const useLetterJump = ({ viewType, parentId, itemType, settings, total, scrollToIndex }: LetterJumpOptions) => {
    const { api, user } = useApi();
    const latestJump = useRef(0);

    return useCallback(async (letter: string) => {
        const jump = ++latestJump.current;
        const bound = getLetterBound(letter, settings.SortOrder);
        if (!bound) {
            scrollToIndex(0);
            return;
        }
        if (!api || !user?.Id) return;

        // Only the total is needed: it is the number of items named before the bound
        const { data } = await getLibraryApi(api).getItems({
            userId: user.Id,
            recursive: true,
            parentId: parentId ?? undefined,
            includeItemTypes: itemType,
            ...getFiltersQuery(viewType, settings),
            nameLessThan: bound,
            enableTotalRecordCount: true,
            enableImages: false,
            enableUserData: false,
            startIndex: 0,
            limit: 1
        });

        // Ignore the answer if another letter was picked in the meantime
        if (jump === latestJump.current) {
            scrollToIndex(getLetterIndex(data.TotalRecordCount ?? 0, total, settings.SortOrder));
        }
    }, [ api, user?.Id, viewType, parentId, itemType, settings, total, scrollToIndex ]);
};
