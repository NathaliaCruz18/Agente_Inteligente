import React, { useState, useRef } from "react";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "arxatec-ui";
import { Download, Home, Loader2, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import { StatusMessage } from "arxatec-ui";
import { FileX } from "lucide-react";
import { handleDownload } from "../../../../utilities";
import { useImageTransforms } from "../../../file_preview_sheet/components/image_viewer/hooks/use_image_transforms";
import { useImageDrag } from "../../../file_preview_sheet/components/image_viewer/hooks/use_image_drag";
import { useContainerSize } from "../../../file_preview_sheet/components/image_viewer/hooks/use_container_size";

interface Props {
  url: string;
  fileName: string;
}

export const ImageUrlViewer: React.FC<Props> = ({ url, fileName }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const imageRef = useRef<HTMLImageElement>(null);

  const { containerRef, containerSize } = useContainerSize();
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
  } = useImageTransforms({ imageSize, containerSize });

  const { isDragging, onMouseDown, onMouseMove, onMouseUp, onMouseLeave } =
    useImageDrag({
      position,
      isImageLoaded: !isLoading && !isError,
      isPending: false,
      isError,
      updatePosition,
    });

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setImageSize({ width: naturalWidth, height: naturalHeight });
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col bg-background h-full w-full">
      <div className="flex items-center justify-between p-4 bg-card border-b border-border shadow-sm">
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={zoomOut}
                disabled={scale <= 0.25 || isError}
                variant="ghost"
                size="icon"
                aria-label="Reducir zoom"
              >
                <ZoomOut className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Reducir zoom</TooltipContent>
          </Tooltip>
          <span className="text-sm font-medium min-w-[60px] text-center text-foreground">
            {Math.round(scale * 100)}%
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={zoomIn}
                disabled={scale >= 4.0 || isError}
                variant="ghost"
                size="icon"
                aria-label="Aumentar zoom"
              >
                <ZoomIn className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Aumentar zoom</TooltipContent>
          </Tooltip>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => handleDownload(url, fileName)}
                disabled={isError}
                variant="ghost"
                size="icon"
                aria-label="Descargar imagen"
              >
                <Download className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Descargar imagen</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={rotate}
                disabled={isError}
                variant="ghost"
                size="icon"
                aria-label="Rotar imagen"
              >
                <RotateCw className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Rotar imagen</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={reset}
                disabled={isError}
                variant="ghost"
                size="icon"
                aria-label="Centrar imagen"
              >
                <Home className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Centrar imagen</TooltipContent>
          </Tooltip>
        </div>
      </div>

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
        {isError ? (
          <StatusMessage
            title="Error al cargar la imagen"
            icon={FileX}
            description="No se pudo cargar la imagen. Verifica que la URL sea válida."
          />
        ) : (
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="size-8 animate-spin text-primary" />
              </div>
            )}
            <img
              ref={imageRef}
              src={url}
              alt="Vista previa"
              className="max-w-full h-auto shadow-lg rounded-lg select-none"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
                transformOrigin: "center",
                transition: isDragging ? "none" : "transform 0.2s, opacity 0.3s",
                pointerEvents: "none",
                opacity: isLoading ? 0 : 1,
              }}
              onLoad={onImageLoad}
              onError={() => {
                setIsLoading(false);
                setIsError(true);
              }}
              draggable={false}
            />
          </div>
        )}
      </div>
    </div>
  );
};
