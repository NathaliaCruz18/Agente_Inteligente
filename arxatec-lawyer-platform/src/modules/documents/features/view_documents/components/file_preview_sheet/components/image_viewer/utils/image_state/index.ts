/**
 * Checks if an image element is fully loaded
 */
export const isImageLoaded = (
  imageElement: HTMLImageElement | null,
  expectedSrc: string
): boolean => {
  return (
    imageElement !== null &&
    imageElement.src === expectedSrc &&
    imageElement.complete &&
    imageElement.naturalWidth > 0
  );
};

/**
 * Gets the natural dimensions of an image element
 */
export const getImageDimensions = (
  imageElement: HTMLImageElement | null
): { width: number; height: number } | null => {
  if (!imageElement || !imageElement.complete || imageElement.naturalWidth === 0) {
    return null;
  }

  return {
    width: imageElement.naturalWidth,
    height: imageElement.naturalHeight,
  };
};
