import descriptionEditorStyles from "@/styles/description-editor.module.css";
import { cn } from "@/utilities";
import { Minus } from "lucide-react";
import { marked } from "marked";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

interface TableFinanceDescriptionCellProps {
  description: string | null | undefined;
  /** True cuando el contenido supera ~3 líneas; el padre puede usar `align-top` en otras celdas. */
  onTallDescriptionChange?: (tall: boolean) => void;
}

const COLLAPSED_MAX_PX = 128;

function readLineHeightPx(el: HTMLElement | null): number {
  if (!el) return 17.5;
  const style = window.getComputedStyle(el);
  const lh = parseFloat(style.lineHeight);
  if (!Number.isNaN(lh) && lh > 0) return lh;
  const fs = parseFloat(style.fontSize) || 14;
  return fs * 1.25;
}

export function TableFinanceDescriptionCell({
  description,
  onTallDescriptionChange,
}: TableFinanceDescriptionCellProps) {
  const [expanded, setExpanded] = useState(false);
  const innerRef = useRef<HTMLDivElement>(null);
  const [fullHeight, setFullHeight] = useState(0);
  const [isTall, setIsTall] = useState(false);

  const measure = useCallback(() => {
    const el = innerRef.current;
    if (!el || !description) {
      setFullHeight(0);
      setIsTall(false);
      onTallDescriptionChange?.(false);
      return;
    }
    const sh = el.scrollHeight;
    const lh = readLineHeightPx(el);
    const tall = sh > lh * 3 + 1;
    setFullHeight(sh);
    setIsTall(tall);
    onTallDescriptionChange?.(tall);
  }, [description, onTallDescriptionChange]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || !description) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [description, measure]);

  useLayoutEffect(() => {
    if (!expanded) return;
    measure();
  }, [expanded, measure]);

  if (!description) {
    return <Minus className="size-4" />;
  }

  const inner = (
    <div
      ref={innerRef}
      className={cn(
        "text-sm text-foreground text-wrap break-words",
        descriptionEditorStyles.editorContent,
      )}
      dangerouslySetInnerHTML={{
        __html: marked.parse(description) as string,
      }}
    />
  );

  if (!isTall) {
    return <div className="min-w-0 text-left">{inner}</div>;
  }

  const maxHeightPx = expanded
    ? Math.max(Math.ceil(fullHeight), COLLAPSED_MAX_PX)
    : COLLAPSED_MAX_PX;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={(e) => {
        e.stopPropagation();
        setExpanded((v) => !v);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          setExpanded((v) => !v);
        }
      }}
      className={cn(
        "min-w-0 text-left rounded-sm outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-ring",
        "overflow-hidden transition-[max-height] duration-300 ease-in-out",
      )}
      style={{ maxHeight: maxHeightPx }}
    >
      {inner}
    </div>
  );
}
