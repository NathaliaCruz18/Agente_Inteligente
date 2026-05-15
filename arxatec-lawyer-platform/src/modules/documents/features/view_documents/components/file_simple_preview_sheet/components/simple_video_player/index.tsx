import React from "react";
import { useVideoPlayer } from "../../../file_preview_sheet/components/video_player/hooks";
import {
  VideoHeader,
  VideoOverlay,
  VideoLoadingOverlay,
  VideoErrorOverlay,
  ErrorState,
} from "../../../file_preview_sheet/components/video_player/components";

interface Props {
  url: string;
  fileName?: string;
}

export const SimpleVideoPlayer: React.FC<Props> = ({ url, fileName }) => {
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

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "video";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!url) {
    return (
      <div className="flex flex-col h-full w-full bg-background">
        <VideoHeader onDownload={handleDownload} disabled />
        <div className="flex-1 flex items-center justify-center">
          <ErrorState />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-background">
      <VideoHeader onDownload={handleDownload} />
      <div
        ref={containerRef}
        className="flex-1 overflow-hidden relative h-full w-full group"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onMouseMove={resetControlsTimeout}
      >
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

        {((!isReady && !hasError) || isBuffering) && (
          <VideoLoadingOverlay isBuffering={isBuffering} />
        )}

        {hasError && <VideoErrorOverlay onDownload={handleDownload} />}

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
