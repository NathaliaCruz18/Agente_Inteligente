import { useMemo, useState } from "react";
import type { Column } from "@/types";
import { ScrollArea, ScrollBar, Button, Separator } from "arxatec-ui";
import { ZoomIn, ZoomOut } from "lucide-react";
import { SIDEBAR_WIDTH, MONTH_WIDTH_BY_ZOOM } from "./constants";
import type { ZoomLevel } from "./constants";
import {
  useTimelineDates,
  useTimelineInteractions,
  useTaskPosition,
} from "./hooks";
import { TimelineHeader } from "./timeline_header";
import { TimelineColumnGroup } from "./timeline_column_group";

interface TimelineGridProps {
  columns: Column[];
  onTaskClick: (taskId: string) => void;
}

export const TimelineGrid = ({ columns, onTaskClick }: TimelineGridProps) => {
  const [collapsedColumns, setCollapsedColumns] = useState<Set<string>>(
    new Set()
  );
  const [zoom, setZoom] = useState<ZoomLevel>("months");

  const handleZoomIn = () => {
    if (zoom === "year") setZoom("months");
  };

  const handleZoomOut = () => {
    if (zoom === "months") setZoom("year");
  };

  const toggleColumn = (columnId: string) => {
    setCollapsedColumns((prev) => {
      const next = new Set(prev);
      if (next.has(columnId)) {
        next.delete(columnId);
      } else {
        next.add(columnId);
      }
      return next;
    });
  };

  const { months, today } = useTimelineDates(columns);
  const monthWidth = useMemo(() => MONTH_WIDTH_BY_ZOOM[zoom], [zoom]);
  const { getTaskStyles, todayPosition } = useTaskPosition({
    months,
    monthWidth,
  });
  const { containerRef, handleMouseDown } = useTimelineInteractions({
    zoom,
    setZoom,
  });

  return (
    <div
      ref={containerRef}
      className="flex flex-col flex-1 h-full overflow-hidden relative"
    >
      {/* Zoom Controls */}
      <div className="absolute bottom-10 right-10 z-50 flex flex-col gap-2 bg-background border shadow-xl p-1.5 rounded-xl">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-lg size-10 hover:bg-accent"
          onClick={handleZoomIn}
          disabled={zoom === "months"}
        >
          <ZoomIn size={20} />
        </Button>
        <Separator className="w-6 mx-auto" />
        <Button
          variant="ghost"
          size="icon"
          className="rounded-lg size-10 hover:bg-accent"
          onClick={handleZoomOut}
          disabled={zoom === "year"}
        >
          <ZoomOut size={20} />
        </Button>
      </div>

      <ScrollArea
        className="flex-1 w-full bg-background border-t h-full"
        style={{ cursor: "grab" }}
        onMouseDown={handleMouseDown}
      >
        <div className="flex w-max min-w-full relative min-h-full">
          {/* Header Row (Sidebar + Months) */}
          <TimelineHeader
            months={months}
            monthWidth={monthWidth}
            today={today}
          />

          {/* Today Indicator Line */}
          <div
            className="absolute top-0 bottom-0 w-px bg-primary z-40 pointer-events-none"
            style={{ left: SIDEBAR_WIDTH + todayPosition }}
          >
            <div className="size-2 bg-primary absolute top-11 -left-[3.5px] rounded-full shadow-[0_0_5px_rgba(var(--primary),0.5)]" />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col w-max min-w-full pb-8">
          {columns.map((column) => (
            <TimelineColumnGroup
              key={column.id}
              column={column}
              isCollapsed={collapsedColumns.has(column.id)}
              onToggle={() => toggleColumn(column.id)}
              months={months}
              monthWidth={monthWidth}
              todayPosition={todayPosition}
              getTaskStyles={getTaskStyles}
              onTaskClick={onTaskClick}
            />
          ))}
        </div>

        <ScrollBar orientation="horizontal" className="z-100 h-3 bg-muted/30" />
        <ScrollBar orientation="vertical" className="z-100 w-3 bg-muted/30" />
      </ScrollArea>
    </div>
  );
};
