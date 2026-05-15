import { useRef, useEffect, useCallback } from "react";

/**
 * Hook para hacer scroll horizontal al hacer click y arrastrar sobre el contenedor.
 * Solo activa el scroll cuando el click es directo en el elemento (e.target === e.currentTarget),
 * útil para no interferir con drag & drop de hijos (ej. dnd-kit).
 *
 * @returns viewportRef - ref a pasar al ScrollArea (viewportRef). onScrollDragStart - handler para onMouseDown del contenedor.
 */
export function useHorizontalDragScroll() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragScrollRef = useRef<{
    startX: number;
    startScrollLeft: number;
  } | null>(null);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const state = dragScrollRef.current;
    if (!state || !viewportRef.current) return;
    const dx = e.clientX - state.startX;
    viewportRef.current.scrollLeft = state.startScrollLeft - dx;
  }, []);

  const handleMouseUp = useCallback(() => {
    dragScrollRef.current = null;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseMove]);

  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const onScrollDragStart = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target !== e.currentTarget || !viewportRef.current) return;
      e.preventDefault();
      dragScrollRef.current = {
        startX: e.clientX,
        startScrollLeft: viewportRef.current.scrollLeft,
      };
      document.body.style.cursor = "grabbing";
      document.body.style.userSelect = "none";
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [handleMouseMove, handleMouseUp]
  );

  return { viewportRef, onScrollDragStart };
}
