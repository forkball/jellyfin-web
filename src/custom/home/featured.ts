import type { ItemDto } from 'types/base/models/item-dto';

/** Widths for full-width backgrounds. The nightly warm-up script on the server uses the same ones. */
const BACKDROP_WIDTHS = [ 1280, 1920 ];

export const getBackdropWidth = (viewportWidth: number, pixelRatio: number) => (
    BACKDROP_WIDTHS.find(width => width >= viewportWidth * pixelRatio) ?? BACKDROP_WIDTHS[BACKDROP_WIDTHS.length - 1]
);

/** Puts items in the order they were picked and drops the ones that cannot be featured (any more). */
export const getFeaturedItems = (ids: string[], items: ItemDto[]) => (
    ids
        .map(id => items.find(item => item.Id === id))
        .filter((item): item is ItemDto => !!item?.BackdropImageTags?.length && !item.UserData?.Played)
);

export const getNextIndex = (index: number, count: number) => (count > 0 ? (index + 1) % count : 0);
