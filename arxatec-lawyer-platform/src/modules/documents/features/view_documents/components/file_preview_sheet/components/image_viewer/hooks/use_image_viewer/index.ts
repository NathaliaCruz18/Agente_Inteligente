import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { getFileURL } from "../../../../../../services";
import { handleDownload } from "../../../../../../utilities";
import { toast } from "sonner";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useHeicConversion } from "../use_heic_conversion";
import { useImageLoadingState } from "../use_image_loading_state";
import { useImageTransforms } from "../use_image_transforms";
import { useImageDrag } from "../use_image_drag";
import { useContainerSize } from "../use_container_size";

/**
 * Main hook for image viewer functionality
 * Handles image loading, HEIC conversion, transformations, and drag interactions
 */
export const useImageViewer = (id: string, mimeType?: string) => {
  const { workspaceId } = useDocumentsParams();
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Fetch image URL
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["file-preview", id],
    queryFn: async () => getFileURL(workspaceId!, id),
    enabled: !!id,
  });

  // Handle HEIC conversion
  const { imageUrl, isConverting } = useHeicConversion({
    imageUrl: data,
    mimeType,
    fileId: id,
  });

  // Track container size
  const { containerSize, containerRef } = useContainerSize();

  // Handle image loading state
  const { imageLoaded, imageSize, isLoading, onImageLoad } =
    useImageLoadingState({
      imageUrl,
      isPending,
      isConverting,
      fileId: id,
      imageRef,
    });

  // Handle image transformations (zoom, rotate, position)
  const {
    scale,
    rotation,
    position,
    zoomIn,
    zoomOut,
    rotate,
    reset,
    onWheel,
    updatePosition,
  } = useImageTransforms({
    imageSize,
    containerSize,
  });

  // Handle drag interactions
  const { isDragging, onMouseDown, onMouseMove, onMouseUp, onMouseLeave } =
    useImageDrag({
      position,
      isImageLoaded: imageLoaded,
      isPending,
      isError,
      updatePosition,
    });

  // Handle download
  const download = async () => {
    try {
      const { data: url } = await refetch();
      if (!url) return;
      handleDownload(url);
    } catch (err) {
      console.error(err);
      toast.error("Error downloading image");
    }
  };

  const setImageRef = (img: HTMLImageElement | null) => {
    imageRef.current = img;
  };

  return {
    data: imageUrl,
    isPending: isPending || isConverting,
    isError,
    isLoading,
    containerRef,
    imageRef: setImageRef,

    scale,
    rotation,
    position,
    isDragging,

    zoomIn,
    zoomOut,
    rotate,
    reset,
    download,

    onImageLoad,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onMouseLeave,
    onWheel,
  };
};
