import { useEffect } from "react";

/** Alineado con paneles layout (`xl` ≈): panel lateral fijo desde este ancho. */
export const LAYOUT_SIDE_PANEL_DESKTOP_BREAKPOINT_PX = 1280;

/**
 * En viewport “desktop”, el panel lateral debe permanecer abierto (`panelOpen`).
 * Corrige cierres residuales (p. ej. estado heredado desde móvil o interacciones antiguas).
 */
export function useEnsureSidePanelOpenOnDesktop(
  width: number,
  panelOpen: boolean,
  setPanelOpen: (open: boolean) => void,
  breakpointPx: number = LAYOUT_SIDE_PANEL_DESKTOP_BREAKPOINT_PX
): void {
  useEffect(() => {
    if (width >= breakpointPx && !panelOpen) {
      setPanelOpen(true);
    }
  }, [breakpointPx, panelOpen, setPanelOpen, width]);
}
