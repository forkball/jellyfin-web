import { describe, expect, it } from 'vitest';

import { getSharedImageSize } from './imageSize';

describe('getSharedImageSize', () => {
    it('gives nearby card sizes the same image size', () => {
        const expected = { fillWidth: 240, fillHeight: 360 };
        expect(getSharedImageSize(213, 319.5, 1)).toEqual(expected);
        expect(getSharedImageSize(200, 300, 1)).toEqual(expected);
        expect(getSharedImageSize(240, 360, 1)).toEqual(expected);
    });

    it('never returns an image smaller than the card', () => {
        expect(getSharedImageSize(241, 361.5, 1).fillWidth).toBe(320);
        expect(getSharedImageSize(130, 195, 3)).toEqual({ fillWidth: 480, fillHeight: 720 });
        expect(getSharedImageSize(1200, 675, 1)).toEqual({ fillWidth: 1200, fillHeight: 675 });
    });

    it('handles missing dimensions', () => {
        expect(getSharedImageSize(200, undefined, 1)).toEqual({ fillWidth: 240, fillHeight: undefined });
        expect(getSharedImageSize(undefined, 100.5, 1)).toEqual({ fillWidth: undefined, fillHeight: 101 });
        expect(getSharedImageSize(undefined, undefined, 1)).toEqual({ fillWidth: undefined, fillHeight: undefined });
    });
});
