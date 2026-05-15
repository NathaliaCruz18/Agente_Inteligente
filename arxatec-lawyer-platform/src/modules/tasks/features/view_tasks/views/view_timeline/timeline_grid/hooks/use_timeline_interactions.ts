import { useRef, useEffect, useCallback } from "react";
import type { ZoomLevel } from "../constants";

interface UseTimelineInteractionsParams {
  zoom: ZoomLevel;
  setZoom: (zoom: ZoomLevel) => void;
}

export const useTimelineInteractions = ({
  zoom,
  setZoom,
}: UseTimelineInteractionsParams) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

  const getScrollViewport = useCallback(() => {
    return containerRef.current?.querySelector(
      "[data-radix-scroll-area-viewport]",
    ) as HTMLElement | null;
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("[data-sidebar]")) return;

      const viewport = getScrollViewport();
      if (!viewport) return;

      isDragging.current = true;
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        scrollLeft: viewport.scrollLeft,
        scrollTop: viewport.scrollTop,
      };
      document.body.style.cursor = "grabbing";
      e.preventDefault();
    },
    [getScrollViewport],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging.current) return;
      const viewport = getScrollViewport();
      if (!viewport) return;

      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      viewport.scrollLeft = dragStart.current.scrollLeft - dx;
      viewport.scrollTop = dragStart.current.scrollTop - dy;
    },
    [getScrollViewport],
  );

  const handleMouseUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    document.body.style.cursor = "";
  }, []);

  useEffect(() => {
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        if (e.deltaY < 0) {
          if (zoom === "year") setZoom("months");
        } else {
          if (zoom === "months") setZoom("year");
        }
        return;
      }

      const viewport = container.querySelector(
        "[data-radix-scroll-area-viewport]",
      ) as HTMLElement | null;
      if (!viewport) return;

      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        viewport.scrollLeft += e.deltaX || e.deltaY;
      } else {
        viewport.scrollTop += e.deltaY;
      }
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [zoom, setZoom]);

  return { containerRef, handleMouseDown };
};
