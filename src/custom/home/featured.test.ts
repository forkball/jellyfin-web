import { describe, expect, it } from 'vitest';

import type { ItemDto } from 'types/base/models/item-dto';

import { getBackdropWidth, getFeaturedItems, getNextIndex } from './featured';

const getItem = (Id: string, other: Partial<ItemDto> = {}): ItemDto => ({ Id, BackdropImageTags: [ 'tag' ], ...other });

describe('getBackdropWidth', () => {
    it('uses the smallest width that fills the screen, up to the largest', () => {
        expect(getBackdropWidth(390, 3)).toBe(1280);
        expect(getBackdropWidth(1440, 1)).toBe(1920);
        expect(getBackdropWidth(2560, 2)).toBe(1920);
    });
});

describe('getFeaturedItems', () => {
    it('keeps the picked order', () => {
        const [ a, b ] = [ getItem('a'), getItem('b') ];
        expect(getFeaturedItems([ 'b', 'a' ], [ a, b ])).toEqual([ b, a ]);
    });

    it('drops items that are gone, watched or without a background', () => {
        const watched = getItem('w', { UserData: { Played: true } as ItemDto['UserData'] });
        const plain = getItem('p', { BackdropImageTags: [] });
        expect(getFeaturedItems([ 'gone', 'w', 'p' ], [ watched, plain ])).toEqual([]);
    });
});

describe('getNextIndex', () => {
    it('wraps around', () => {
        expect(getNextIndex(0, 3)).toBe(1);
        expect(getNextIndex(2, 3)).toBe(0);
        expect(getNextIndex(0, 0)).toBe(0);
    });
});
