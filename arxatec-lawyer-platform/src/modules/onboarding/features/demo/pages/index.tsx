import { useCallback, useEffect, useRef, useState } from "react";
import { useTitle, useWorkspace, useAuth } from "@/hooks";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { useMutation } from "@tanstack/react-query";
import { markDemoSeen } from "../services";
import { useUserStore } from "@/store";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { ArrowRight, Loader2, Volume2, VolumeX } from "lucide-react";
import { Button, Isotype, Label, Slider } from "arxatec-ui";

const DEMO_VIDEO_URL =
  "https://res.cloudinary.com/dmtojwnae/video/upload/v1777697841/onboarding_v1_ajkqgc.mov";

const EXIT_FADE_MS = 520;

export default function DemoOnboardingPage() {
  const { changeTitle } = useTitle();
  const navigate = useNavigate();
  const { workspaceId } = useWorkspace();
  const { user } = useAuth();
  const setUser = useUserStore((s) => s.setUser);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [volume, setVolume] = useState(0.45);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    changeTitle("Bienvenido a Arxatec");
  }, [changeTitle]);

  const { mutate, isPending } = useMutation({
    mutationFn: () => markDemoSeen(),
    onSuccess: () => {
      if (user) {
        const updatedUser = { ...user, has_seen_demo: true };
        setUser(updatedUser);
        localStorage.setItem(
          LOCAL_STORAGE_KEYS.USER_AUTH,
          JSON.stringify(updatedUser)
        );
      }
      localStorage.setItem(LOCAL_STORAGE_KEYS.DEMO_COMPLETED, "true");
      setIsExiting(true);
    },
  });

  useEffect(() => {
    if (!isExiting) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const delay = reducedMotion ? 0 : EXIT_FADE_MS;
    const id = window.setTimeout(() => {
      navigate(RouteHelpers.viewCases(workspaceId!), {
        replace: true,
        state: { fromDemo: true },
      });
    }, delay);
    return () => window.clearTimeout(id);
  }, [isExiting, navigate, workspaceId]);

  const completeDemo = useCallback(() => {
    mutate();
  }, [mutate]);

  const handleStart = () => {
    const el = videoRef.current;
    if (!el) return;
    el.volume = volume;
    el.muted = false;
    el.play().catch(() => {});
    setStarted(true);
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    if (muted) {
      if (volume === 0) {
        setVolume(0.45);
        el.volume = 0.45;
      }
      setMuted(false);
      return;
    }
    setMuted(true);
  };

  return (
    <div
      className={[
        "fixed inset-0 z-100 bg-black transition-opacity duration-500 ease-out",
        isExiting ? "pointer-events-none opacity-0" : "opacity-100",
        "motion-reduce:transition-none",
      ].join(" ")}
    >
      <video
        ref={videoRef}
        className="absolute inset-0 size-full object-cover"
        src={DEMO_VIDEO_URL}
        muted={muted}
        playsInline
        preload="auto"
        onEnded={completeDemo}
      />

      {!started && (
        <div className="absolute inset-0 z-20 flex items-start justify-center flex-col max-w-md mx-auto text-left w-full">
          <Isotype className="size-6" />
          <h2 className="text-xl font-bold font-serif text-white mt-4 text-left">
            Bienvenido, {user?.name || "a Arxatec"}
          </h2>
          <p className="text-left text-muted-foreground text-sm w-full">
            Haz click para comenzar a explorar Arxatec y descubre cómo podemos
            ayudarte a gestionar tus casos de manera eficiente.
          </p>
          <Button
            type="button"
            onClick={handleStart}
            size="sm"
            variant="ghost"
            className="text-white! bg-white/10 focus-visible:bg-white/20 hover:bg-white/20 transition-all cursor-pointer mt-4"
          >
            Descubrir Arxatec
            <ArrowRight className="size-4" />
          </Button>
        </div>
      )}

      {started && (
        <div
          className={[
            "group pointer-events-auto absolute z-10 flex items-center rounded-full",
            "border border-white/10 bg-black/40 backdrop-blur-sm",
            "bottom-[max(1rem,env(safe-area-inset-bottom))]",
            "right-[max(1rem,env(safe-area-inset-right))]",
          ].join(" ")}
        >
          <div
            className={[
              "flex items-center overflow-hidden transition-[width,opacity] duration-200 ease-out motion-reduce:transition-none",
              "w-0 opacity-0 group-hover:w-28 group-hover:opacity-100 group-focus-within:w-28 group-focus-within:opacity-100",
            ].join(" ")}
          >
            <div className="flex w-28 shrink-0 items-center pl-3 pr-1">
              <Label htmlFor="demo-onboarding-volume" className="sr-only">
                Volumen
              </Label>
              <Slider
                id="demo-onboarding-volume"
                value={[volume]}
                min={0}
                max={1}
                step={0.05}
                onValueChange={(v) => {
                  const next = v[0] ?? 0;
                  setVolume(next);
                  const node = videoRef.current;
                  if (node) {
                    node.volume = next;
                    if (next > 0) setMuted(false);
                    if (next === 0) setMuted(true);
                  }
                }}
                className="w-full"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={toggleMute}
            className="cursor-pointer rounded-full p-2 text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            aria-label={muted || volume === 0 ? "Activar sonido" : "Silenciar"}
          >
            {muted || volume === 0 ? (
              <VolumeX className="size-4" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </button>
        </div>
      )}

      {isPending && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50">
          <Loader2 className="size-10 animate-spin text-white" aria-hidden />
        </div>
      )}
    </div>
  );
}
