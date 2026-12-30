import React, { type FC, useMemo } from 'react';

import SectionContainer from 'components/common/SectionContainer';
import { getUserItemsKey } from 'custom/watchlist/watchlist';
import { useApi } from 'hooks/useApi';
import type { ItemDto } from 'types/base/models/item-dto';
import type { CardOptions } from 'types/cardOptions';

export interface RowProps {
    title: string;
    url?: string;
    items: ItemDto[] | undefined;
    cardOptions: CardOptions;
}

/** A row of cards that stays up to date when one of its items changes. Hidden while it is empty. */
const Row: FC<RowProps> = ({ title, url, items, cardOptions }) => {
    const { user, __legacyApiClient__ } = useApi();
    const queryKey = useMemo(() => getUserItemsKey(user?.Id), [ user?.Id ]);

    if (!items?.length) return null;

    return (
        <SectionContainer
            sectionHeaderProps={{ title, url }}
            itemsContainerProps={{ queryKey }}
            items={items}
            cardOptions={{ ...cardOptions, queryKey, serverId: __legacyApiClient__?.serverId() }}
        />
    );
};

export default Row;
