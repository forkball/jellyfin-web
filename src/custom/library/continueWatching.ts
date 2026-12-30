import type { ItemDto } from 'types/base/models/item-dto';

/** Combines episodes that are not finished with the next episodes of other shows, each show once. */
export const getContinueWatching = (unfinished: ItemDto[], nextUp: ItemDto[], limit: number) => {
    const seen = new Set<string | null | undefined>();
    return [ ...unfinished, ...nextUp ].filter(({ Id, SeriesId }) => {
        const key = SeriesId ?? Id;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    }).slice(0, limit);
};
