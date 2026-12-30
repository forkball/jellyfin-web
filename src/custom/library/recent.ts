import type { ItemDto } from 'types/base/models/item-dto';

/** Leaves out titles that were never played, which the server puts at the end of the list. */
export const getPlayed = (items: ItemDto[]) => items.filter(item => !!item.UserData?.LastPlayedDate);

/** Gets the shows of the episodes that were watched last, each show once. */
export const getRecentSeriesIds = (episodes: ItemDto[], limit: number) => (
    [ ...new Set(getPlayed(episodes).flatMap(({ SeriesId }) => SeriesId ?? [])) ].slice(0, limit)
);

/** Puts items in the order of the ids. */
export const sortByIds = (items: ItemDto[], ids: string[]) => (
    ids.flatMap(id => items.find(item => item.Id === id) ?? [])
);
