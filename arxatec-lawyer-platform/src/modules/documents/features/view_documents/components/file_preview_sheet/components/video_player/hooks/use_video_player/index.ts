import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";

export interface UseVideoPlayerReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  playing: boolean;
  played: number;
  playedSeconds: number;
  duration: number;
  volume: number;
  muted: boolean;
  isFullscreen: boolean;
  showControls: boolean;
  isHovering: boolean;
  isReady: boolean;
  isBuffering: boolean;
  hasError: boolean;
  setIsHovering: (value: boolean) => void;
  handlePlayPause: () => void;
  handleSeekChange: (value: number[]) => void;
  handleVolumeChange: (value: number[]) => void;
  toggleMute: () => void;
  toggleFullscreen: () => void;
  resetControlsTimeout: () => void;
  handleTimeUpdate: () => void;
  handleLoadedMetadata: () => void;
  handleCanPlay: () => void;
  handleWaiting: () => void;
  handlePlaying: () => void;
  handlePause: () => void;
  handleEnded: () => void;
  handleError: () => void;
}

export const useVideoPlayer = (
  url: string | undefined
): UseVideoPlayerReturn => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(0);
  const [playedSeconds, setPlayedSeconds] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const loadTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Resetear estado cuando cambia la URL
  useEffect(() => {
    if (url && videoRef.current) {
      setIsReady(false);
      setIsBuffering(false);
      setHasError(false);
      setPlaying(false);
      setPlayed(0);
      setPlayedSeconds(0);

      // Cargar el video
      videoRef.current.load();

      // Timeout para detectar si el video nunca carga
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
      loadTimeoutRef.current = setTimeout(() => {
        setIsReady((currentReady) => {
          if (!currentReady) {
            console.warn(
              "El video no se cargó en 10 segundos, verificando URL:",
              url
            );
            setHasError(true);
          }
          return currentReady;
        });
      }, 10000);
    }

    return () => {
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
    };
  }, [url]);

  // Sincronizar el estado de reproducción con el elemento video
  useEffect(() => {
    if (videoRef.current) {
      if (playing && videoRef.current.paused) {
        videoRef.current.play().catch((error) => {
          console.error("Error al reproducir:", error);
        });
      } else if (!playing && !videoRef.current.paused) {
        videoRef.current.pause();
      }
    }
  }, [playing]);

  // Sincronizar el volumen
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  // Manejar cambios de pantalla completa
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = setTimeout(() => {
      if (playing) {
        setShowControls(false);
      }
    }, 3000);
  }, [playing]);

  // Manejar visibilidad de controles
  useEffect(() => {
    if (isHovering || !playing) {
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    } else {
      resetControlsTimeout();
    }

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isHovering, playing, resetControlsTimeout]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch((error) => {
          console.error("Error al reproducir:", error);
          toast.error("Error al reproducir el video");
        });
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      if (total > 0) {
        setPlayed(current / total);
        setPlayedSeconds(current);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setIsReady(true);
      setIsBuffering(false);
      setHasError(false);
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
    }
  };

  const handleCanPlay = () => {
    setIsReady(true);
    setIsBuffering(false);
    setHasError(false);
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current);
    }
  };

  const handleWaiting = () => {
    setIsBuffering(true);
  };

  const handlePlaying = () => {
    setIsBuffering(false);
    setPlaying(true);
  };

  const handlePause = () => {
    setPlaying(false);
  };

  const handleEnded = () => {
    setPlaying(false);
    setPlayed(0);
    setPlayedSeconds(0);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  };

  const handleError = () => {
    console.error("Error en el reproductor de video");
    console.error("URL del video:", url);
    setIsReady(false);
    setHasError(true);
    setIsBuffering(false);
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current);
    }
    toast.error("Error al reproducir el video");
  };

  const handleSeekChange = (value: number[]) => {
    const newValue = value[0] / 100;
    setPlayed(newValue);
    if (videoRef.current && duration > 0) {
      videoRef.current.currentTime = newValue * duration;
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0] / 100;
    setVolume(newVolume);
    if (newVolume > 0) {
      setMuted(false);
    }
  };

  const toggleMute = () => {
    setMuted(!muted);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return {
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
  };
};
