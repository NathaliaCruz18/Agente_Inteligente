import { ErrorState, LoadingState, Toolbar } from "./components";
import { useImageViewer } from "./hooks";

interface Props {
  id: string;
  mimeType?: string;
}

export const ImageViewer: React.FC<Props> = ({ id, mimeType }) => {
  const viewer = useImageViewer(id, mimeType);

  return (
    <div className="flex flex-col bg-background h-full w-full">
      <Toolbar
        handleZoomOut={viewer.zoomOut}
        handleZoomIn={viewer.zoomIn}
        scale={viewer.scale}
        isPending={viewer.isPending}
        isError={viewer.isError}
        handleDownloadFile={viewer.download}
        handleRotate={viewer.rotate}
        handleReset={viewer.reset}
      />

      <div
        ref={viewer.containerRef}
        className="flex-1 overflow-hidden p-6 flex items-center justify-center"
        onMouseDown={viewer.onMouseDown}
        onMouseMove={viewer.onMouseMove}
        onMouseUp={viewer.onMouseUp}
        onMouseLeave={viewer.onMouseLeave}
        onWheel={viewer.onWheel}
        style={{ cursor: viewer.isDragging ? "grabbing" : "grab" }}
      >
        {viewer.isPending ? (
          <LoadingState />
        ) : viewer.isError ? (
          <ErrorState />
        ) : viewer.data ? (
          <div className="relative w-full h-full flex-col flex items-center justify-center">
            {viewer.isLoading && (
              <LoadingState className="absolute top-0 left-0 w-full h-full" />
            )}
            <img
              ref={viewer.imageRef}
              src={viewer.data}
              alt="Vista previa"
              className={`max-w-full h-auto shadow-lg rounded-lg select-none transition-opacity duration-300 `}
              style={{
                transform: `
                  translate(${viewer.position.x}px, ${viewer.position.y}px)
                  scale(${viewer.scale})
                  rotate(${viewer.rotation}deg)
                `,
                transformOrigin: "center",
                transition: viewer.isDragging
                  ? "none"
                  : "transform 0.2s, opacity 0.3s",
                pointerEvents: "none",
                opacity: viewer.isLoading ? 0 : 1,
              }}
              onLoad={viewer.onImageLoad}
              draggable={false}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};
