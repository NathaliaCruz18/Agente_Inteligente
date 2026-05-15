import React, { useRef } from "react";
import {
  ErrorState,
  LoadingState,
  Toolbar,
} from "../../../file_preview_sheet/components/image_viewer/components";
import {
  useHeicConversion,
  useImageLoadingState,
  useImageTransforms,
  useImageDrag,
  useContainerSize,
} from "../../../file_preview_sheet/components/image_viewer/hooks";

interface Props {
  url: string;
  mimeType?: string;
}

export const SimpleImageViewer: React.FC<Props> = ({ url, mimeType }) => {
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Handle HEIC conversion
  const { imageUrl, isConverting } = useHeicConversion({
    imageUrl: url,
    mimeType,
    fileId: url,
  });

  // Track container size
  const { containerSize, containerRef } = useContainerSize();

  // Handle image loading state
  const { imageLoaded, imageSize, isLoading, onImageLoad } =
    useImageLoadingState({
      imageUrl,
      isPending: false,
      isConverting,
      fileId: url,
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
      isPending: false,
      isError: false,
      updatePosition,
    });

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = url;
    a.download = "image";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="flex flex-col bg-background h-full w-full">
      <Toolbar
        handleZoomOut={zoomOut}
        handleZoomIn={zoomIn}
        scale={scale}
        isPending={isConverting}
        isError={false}
        handleDownloadFile={handleDownload}
        handleRotate={rotate}
        handleReset={reset}
      />

      <div
        ref={containerRef}
        className="flex-1 overflow-hidden p-6 flex items-center justify-center"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onWheel={onWheel}
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
      >
        {isConverting ? (
          <LoadingState />
        ) : imageUrl ? (
          <div className="relative w-full h-full flex items-center justify-center">
            {isLoading && <LoadingState />}
            <img
              ref={(ref) => {
                imageRef.current = ref;
              }}
              src={imageUrl}
              alt="Vista previa"
              className="max-w-full h-auto shadow-lg rounded-lg select-none transition-opacity duration-300"
              style={{
                transform: `
                  translate(${position.x}px, ${position.y}px)
                  scale(${scale})
                  rotate(${rotation}deg)
                `,
                transformOrigin: "center",
                transition: isDragging
                  ? "none"
                  : "transform 0.2s, opacity 0.3s",
                pointerEvents: "none",
                opacity: isLoading ? 0 : 1,
              }}
              onLoad={onImageLoad}
              draggable={false}
            />
          </div>
        ) : (
          <ErrorState />
        )}
      </div>
    </div>
  );
};
