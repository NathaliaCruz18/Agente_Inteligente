import React from "react";
import { useQuery } from "@tanstack/react-query";
import { handleDownload } from "@/utilities";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { toast } from "sonner";
import { getFileURL } from "../../../../services";
import { useVideoPlayer } from "./hooks";
import {
  VideoHeader,
  VideoOverlay,
  VideoLoadingOverlay,
  VideoErrorOverlay,
  LoadingState,
  ErrorState,
} from "./components";

interface Props {
  id: string;
  fileName?: string;
}

export const VideoPlayer: React.FC<Props> = ({ id, fileName }) => {
  const { workspaceId } = useDocumentsParams();
  const {
    data: url,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["file-preview", id],
    queryFn: async () => getFileURL(workspaceId!, id),
    enabled: !!id,
  });

  const {
    videoRef,
    containerRef,
    playing,
    played,
    playedSeconds,
    duration,
    volume,
    muted,
    isFullscreen,
    showControls,
    isHovering,
    isReady,
    isBuffering,
    hasError,
    setIsHovering,
    handlePlayPause,
    handleSeekChange,
    handleVolumeChange,
    toggleMute,
    toggleFullscreen,
    resetControlsTimeout,
    handleTimeUpdate,
    handleLoadedMetadata,
    handleCanPlay,
    handleWaiting,
    handlePlaying,
    handlePause,
    handleEnded,
    handleError,
  } = useVideoPlayer(url);

  const handleDownloadFile = async () => {
    try {
      const { data: url } = await refetch();
      if (!url) return;
      handleDownload(url, fileName);
    } catch (error) {
      console.error(error);
      toast.error("Error al descargar el video");
    }
  };

  if (isPending) {
    return (
      <div className="flex flex-col h-full w-full bg-background">
        <VideoHeader onDownload={handleDownloadFile} disabled />
        <div className="flex-1 flex items-center justify-center">
          <LoadingState />
        </div>
      </div>
    );
  }

  if (isError || !url) {
    return (
      <div className="flex flex-col h-full w-full bg-background">
        <VideoHeader onDownload={handleDownloadFile} disabled />
        <div className="flex-1 flex items-center justify-center">
          <ErrorState />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-background">
      <VideoHeader onDownload={handleDownloadFile} />
      <div
        ref={containerRef}
        className="flex-1 overflow-hidden relative h-full w-full group"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onMouseMove={resetControlsTimeout}
      >
        {url && (
          <div className="absolute inset-0 w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              src={url}
              className="w-full h-full object-contain xl:object-cover"
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onCanPlay={handleCanPlay}
              onWaiting={handleWaiting}
              onPlaying={handlePlaying}
              onPause={handlePause}
              onEnded={handleEnded}
              onError={handleError}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
              }}
            />
          </div>
        )}

        {/* Loader while loading */}
        {((!isReady && !hasError) || isBuffering) && (
          <VideoLoadingOverlay isBuffering={isBuffering} />
        )}

        {/* Error message */}
        {hasError && <VideoErrorOverlay onDownload={handleDownloadFile} />}

        {/* Overlay with controls */}
        <VideoOverlay
          showControls={showControls}
          isHovering={isHovering}
          isFullscreen={isFullscreen}
          playing={playing}
          played={played}
          playedSeconds={playedSeconds}
          duration={duration}
          volume={volume}
          muted={muted}
          onToggleFullscreen={toggleFullscreen}
          onPlayPause={handlePlayPause}
          onSeekChange={handleSeekChange}
          onVolumeChange={handleVolumeChange}
          onToggleMute={toggleMute}
        />
      </div>
    </div>
  );
};
