import type { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { useQueries } from '@tanstack/react-query';
import classNames from 'classnames';
import React, { type FC, type MutableRefObject, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import ResizeObserver from 'resize-observer-polyfill';
import { useDebounceValue } from 'usehooks-ts';

import Card from 'components/cardbuilder/Card/Card';
import { setCardData } from 'components/cardbuilder/cardBuilder';
import { useApi } from 'hooks/useApi';
import { getItemsViewByTypeQuery } from 'hooks/useFetchItems';
import { useUserSettings } from 'hooks/useUserSettings';
import type { ItemDto } from 'types/base/models/item-dto';
import type { CardOptions } from 'types/cardOptions';
import type { LibraryViewSettings, ParentId } from 'types/library';
import type { LibraryTab } from 'types/libraryTab';

import { isCardUnchanged } from '../isCardUnchanged';
import { type GridLayout, type ItemRange, getPagesInRange, getSpacerHeights, getVisibleRange } from './gridMath';

import 'components/cardbuilder/card.scss';
import './continuousGrid.scss';

/** Enough items to measure the grid before its real size is known. */
const INITIAL_ITEMS = 48;
/** Skip loading pages that are only passed over, such as when dragging the scrollbar. */
const PAGE_SETTLE_MS = 100;

const MemoCard = memo(Card, isCardUnchanged);

/** Scroll positions by history entry, so that going back returns to the same place. */
const scrollPositions = new Map<string, number>();

const measureLayout = (container: HTMLElement): GridLayout | undefined => {
    const cards = container.querySelectorAll<HTMLElement>(':scope > .card');
    if (!cards.length) return;

    const first = cards[0].getBoundingClientRect();
    if (!first.height) return;

    for (let i = 1; i < cards.length; i++) {
        const { top } = cards[i].getBoundingClientRect();
        if (top - first.top > 1) return { columns: i, rowHeight: top - first.top };
    }
    // Everything fits in one row
    return { columns: cards.length, rowHeight: first.height };
};

const isSelecting = () => !!document.querySelector('.itemSelectionPanel');

interface ContinuousGridProps {
    firstItems: ItemDto[];
    total: number;
    cardOptions: CardOptions;
    viewType: LibraryTab;
    parentId: ParentId;
    itemType: BaseItemKind[] | undefined;
    settings: LibraryViewSettings;
    scrollToIndexRef: MutableRefObject<((index: number) => void) | null>;
}

/**
 * A card grid that scrolls through a whole library while only rendering the cards near the
 * viewport. Cards stay direct children of the items container, as styles and shortcuts expect.
 */
const ContinuousGrid: FC<ContinuousGridProps> = ({
    firstItems,
    total,
    cardOptions,
    viewType,
    parentId,
    itemType,
    settings,
    scrollToIndexRef
}) => {
    const currentApi = useApi();
    const { libraryPageSize } = useUserSettings();
    const pageSize = libraryPageSize || Math.max(1, total);

    const topRef = useRef<HTMLDivElement>(null);
    const [ layout, setLayout ] = useState<GridLayout>();
    const [ range, setRange ] = useState<ItemRange>({ start: 0, end: Math.min(total, INITIAL_ITEMS) });

    // Resolve the card shape once from the first page so that it cannot change while scrolling
    const options = useMemo(() => {
        const resolved = { ...cardOptions };
        setCardData(firstItems, resolved);
        return resolved;
    }, [ cardOptions, firstItems ]);

    // Loading
    const pages = getPagesInRange(range, pageSize, total);
    const pagesKey = pages.join();
    const [ settledPagesKey ] = useDebounceValue(pagesKey, PAGE_SETTLE_MS);
    const results = useQueries({
        queries: pages.map(page => ({
            ...getItemsViewByTypeQuery(currentApi, viewType, parentId, itemType, { ...settings, StartIndex: page * pageSize }),
            refetchOnWindowFocus: false,
            enabled: !!currentApi.api && !!currentApi.user?.Id && pagesKey === settledPagesKey
        }))
    });
    const getItem = (index: number): ItemDto | undefined => {
        const page = Math.floor(index / pageSize);
        return results[page - pages[0]]?.data?.Items?.[index - page * pageSize];
    };

    // Measuring
    const updateLayout = useCallback(() => {
        const container = topRef.current?.parentElement;
        const next = container && measureLayout(container);
        if (!next) return;
        setLayout(prev => (
            prev?.columns === next.columns && Math.abs(prev.rowHeight - next.rowHeight) < 0.5 ? prev : next
        ));
    }, []);

    useLayoutEffect(updateLayout, [ updateLayout, options, total ]);

    useEffect(() => {
        const container = topRef.current?.parentElement;
        if (!container) return;

        let width = container.clientWidth;
        const observer = new ResizeObserver(() => {
            if (container.clientWidth === width) return;
            width = container.clientWidth;
            updateLayout();
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, [ updateLayout ]);

    // Scrolling
    const updateRange = useCallback(() => {
        if (!layout || !topRef.current) return;
        const next = getVisibleRange({
            ...layout,
            offset: -topRef.current.getBoundingClientRect().top,
            viewportHeight: window.innerHeight,
            total
        });
        setRange(prev => {
            // Keep selected cards rendered, as the selection lives in their elements
            const merged = isSelecting() ? {
                start: Math.min(prev.start, next.start),
                end: Math.max(prev.end, next.end)
            } : next;
            return merged.start === prev.start && merged.end === prev.end ? prev : merged;
        });
    }, [ layout, total ]);

    useLayoutEffect(updateRange, [ updateRange ]);

    const { key: locationKey } = useLocation();
    const navigationType = useNavigationType();
    const positionKey = `${locationKey}:${parentId}:${viewType}:${JSON.stringify(settings)}`;
    const isPositionReady = useRef(false);

    useEffect(() => {
        let frame = 0;
        const onScroll = () => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                if (isPositionReady.current) scrollPositions.set(positionKey, window.scrollY);
                updateRange();
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [ updateRange, positionKey ]);

    const isMeasured = !!layout;
    useEffect(() => {
        if (!isMeasured || isPositionReady.current) return;
        // Wait a frame because showing a page first scrolls it to the top
        const frame = requestAnimationFrame(() => {
            const position = navigationType === 'POP' ? scrollPositions.get(positionKey) : undefined;
            if (position) window.scrollTo(0, position);
            isPositionReady.current = true;
        });
        return () => cancelAnimationFrame(frame);
    }, [ isMeasured, navigationType, positionKey ]);

    // Positions are calculated exactly. If the browser also adjusts them when the header changes
    // height, going back ends up in the wrong place.
    useLayoutEffect(() => {
        const { style } = document.documentElement;
        const previous = style.getPropertyValue('overflow-anchor');
        style.setProperty('overflow-anchor', 'none');
        return () => style.setProperty('overflow-anchor', previous);
    }, []);

    // A new sort or filter is a new list, so start from the top
    const previousPositionKey = useRef(positionKey);
    useEffect(() => {
        if (previousPositionKey.current === positionKey) return;
        previousPositionKey.current = positionKey;
        window.scrollTo(0, 0);
    }, [ positionKey ]);

    useEffect(() => {
        scrollToIndexRef.current = index => {
            if (!layout) return;
            // The grid starts right below the header, so the row offset is also the scroll position
            window.scrollTo(0, Math.floor(index / layout.columns) * layout.rowHeight);
        };
        return () => {
            scrollToIndexRef.current = null;
        };
    }, [ layout, scrollToIndexRef ]);

    const spacers = layout ? getSpacerHeights(range, layout, total) : { top: 0, bottom: 0 };
    const cards = [];
    const seenIds = new Set<string>();
    for (let index = range.start; index < Math.min(range.end, total); index++) {
        const item = getItem(index);
        // The same item can be on two pages if the library changed between loading them
        const isUnique = !!item?.Id && !seenIds.has(item.Id);
        if (item?.Id) seenIds.add(item.Id);

        cards.push(item ? (
            <MemoCard key={isUnique ? item.Id : `duplicate-${index}`} item={item} cardOptions={options} />
        ) : (
            <div
                key={`placeholder-${index}`}
                className={classNames('card', `${options.shape}Card`)}
                style={{ height: layout?.rowHeight }}
                aria-hidden='true'
            >
                <div className='cardBox cardBox-bottompadded'>
                    <div className='cardScalable'>
                        <div className={`cardPadder cardPadder-${options.shape}`} />
                    </div>
                </div>
            </div>
        ));
    }

    return (
        <>
            <div ref={topRef} className='continuousGrid-spacer' style={{ height: spacers.top }} />
            {cards}
            <div className='continuousGrid-spacer' style={{ height: spacers.bottom }} />
        </>
    );
};

export default ContinuousGrid;
