import { useState, useRef, useEffect, useMemo } from "react";
import { isImageLoaded, getImageDimensions } from "../../utils/image_state";

interface UseImageLoadingStateParams {
  imageUrl: string | undefined;
  isPending: boolean;
  isConverting: boolean;
  fileId: string;
  imageRef: React.RefObject<HTMLImageElement | null>;
}

/**
 * Hook to manage image loading state and prevent unnecessary reloads
 */
export const useImageLoadingState = ({
  imageUrl,
  isPending,
  isConverting,
  fileId,
  imageRef,
}: UseImageLoadingStateParams) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const lastLoadedIdRef = useRef<string | null>(null);
  const lastLoadedUrlRef = useRef<string | null>(null);

  // Reset when file ID changes
  useEffect(() => {
    if (lastLoadedIdRef.current !== fileId) {
      setImageLoaded(false);
      setImageSize({ width: 0, height: 0 });
      lastLoadedIdRef.current = fileId;
      lastLoadedUrlRef.current = null;
    }
  }, [fileId]);

  // Check if image is already loaded in DOM and update state
  useEffect(() => {
    if (
      imageUrl &&
      !isPending &&
      !isConverting &&
      !imageLoaded &&
      isImageLoaded(imageRef.current, imageUrl)
    ) {
      const dimensions = getImageDimensions(imageRef.current);
      if (dimensions) {
        setImageLoaded(true);
        setImageSize(dimensions);
        lastLoadedUrlRef.current = imageUrl;
      }
    }
  }, [imageUrl, isPending, isConverting, imageLoaded, imageRef]);

  // Use useMemo to calculate if loading should be shown
  const shouldShowLoading = useMemo(() => {
    // Show loading if pending, converting, or no URL
    if (isPending || isConverting || !imageUrl) {
      return true;
    }

    // Don't show loading if URL is the same as already loaded and image is loaded
    if (imageUrl === lastLoadedUrlRef.current && imageLoaded) {
      return false;
    }

    // Check if image is already loaded in DOM
    if (isImageLoaded(imageRef.current, imageUrl)) {
      return false;
    }

    // Show loading if not loaded
    return true;
  }, [isPending, isConverting, imageUrl, imageLoaded, imageRef]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const dimensions = getImageDimensions(img);
    
    if (dimensions) {
      setImageLoaded(true);
      setImageSize(dimensions);
      lastLoadedUrlRef.current = img.src;
    }
  };

  return {
    imageLoaded,
    imageSize,
    isLoading: shouldShowLoading,
    onImageLoad: handleImageLoad,
  };
};
