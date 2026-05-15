import { useTitle, useWindowSize } from "@/hooks";
import { useEffect, useState } from "react";
import { CreateEventSheet, PanelCalendar } from "../components";
import { ViewDay, ViewMonth, ViewSchedule, ViewWeek, ViewYear } from "../views";
import { cn } from "@/utilities";
import { VIEW_TYPE, type ViewType } from "../types";
import { PanelLeftOpen } from "lucide-react";
import { Button } from "arxatec-ui";

export default function ViewCalendarPage() {
  const { changeTitle } = useTitle();
  const [date, setDate] = useState<Date>(new Date());
  const [view, setView] = useState<ViewType>(VIEW_TYPE.WEEK);
  const [panelOpen, setPanelOpen] = useState<boolean>(false);
  const [openSheet, setOpenSheet] = useState<boolean>(false);
  const { width } = useWindowSize();

  useEffect(() => {
    const value = width >= 1280;
    if (value !== panelOpen) {
      setPanelOpen(value);
    }
  }, [width]);

  useEffect(() => {
    changeTitle("Calendario - Arxatec");
  }, []);
  return (
    <div className="h-screen flex flex-col">
      <div className="isolate flex min-h-0 flex-1 flex-auto bg-background overflow-hidden">
        <PanelCalendar
          date={date}
          setDate={setDate}
          panelOpen={panelOpen}
          setPanelOpen={setPanelOpen}
          width={width}
          view={view}
          setView={setView}
          onCreateEvent={() => setOpenSheet(true)}
        />
        <div
          className={cn(
            "w-full h-full min-h-0 flex-1 relative transition-all duration-300 z-40 flex flex-col",
            panelOpen && width >= 1280 ? "pl-80" : "pl-0"
          )}
        >
          {width < 1280 && (
            <div className="flex shrink-0 items-center gap-2 border-b border-muted bg-background px-3 py-2 xl:hidden">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="size-8 shrink-0 p-0"
                onClick={() => setPanelOpen(true)}
                aria-label="Abrir panel del calendario"
              >
                <PanelLeftOpen className="size-4" />
              </Button>
            </div>
          )}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {view === VIEW_TYPE.DAY && <ViewDay date={date} />}
            {view === VIEW_TYPE.MONTH && <ViewMonth date={date} />}
            {view === VIEW_TYPE.WEEK && (
              <ViewWeek date={date} setDate={setDate} />
            )}
            {view === VIEW_TYPE.YEAR && <ViewYear date={date} />}
            {view === VIEW_TYPE.SCHEDULE && <ViewSchedule date={date} />}
          </div>
        </div>
      </div>
      <CreateEventSheet
        open={openSheet}
        onOpenChange={setOpenSheet}
        date={date}
      />
    </div>
  );
}
