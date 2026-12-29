import type { ItemDto } from 'types/base/models/item-dto';
import type { CardOptions } from 'types/cardOptions';

interface CardProps {
    item: ItemDto;
    cardOptions: CardOptions;
}

/**
 * Lets React skip cards whose item and options did not change. React Query keeps the same
 * object for unchanged items after a refetch, so comparing items by reference is enough.
 */
export const isCardUnchanged = (prev: CardProps, next: CardProps) => {
    if (prev.item !== next.item) return false;
    if (prev.cardOptions === next.cardOptions) return true;

    const prevKeys = Object.keys(prev.cardOptions) as (keyof CardOptions)[];
    const nextKeys = Object.keys(next.cardOptions) as (keyof CardOptions)[];
    return prevKeys.length === nextKeys.length
        && nextKeys.every(key => Object.is(prev.cardOptions[key], next.cardOptions[key]));
};
