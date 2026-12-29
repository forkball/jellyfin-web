/**
 * Image widths to request, in physical pixels. The server resizes an image the first time each
 * size is requested, which is slow, so all screens share a few sizes instead of using exact ones.
 * Keep in sync with any script that prepares images in advance.
 */
const IMAGE_WIDTHS = [ 160, 240, 320, 480, 640, 960 ];

/** Gets the image size to request for a card, rounded up to a shared width. */
export const getSharedImageSize = (width: number | undefined, height: number | undefined, pixelRatio: number) => {
    // Dimensions must be whole numbers or the API will reject the request
    if (!width) {
        return { fillWidth: undefined, fillHeight: height ? Math.ceil(height * pixelRatio) : undefined };
    }

    const exactWidth = Math.ceil(width * pixelRatio);
    const fillWidth = IMAGE_WIDTHS.find(w => w >= exactWidth) ?? exactWidth;
    return {
        fillWidth,
        fillHeight: height ? Math.max(1, Math.round(fillWidth * height / width)) : undefined
    };
};
