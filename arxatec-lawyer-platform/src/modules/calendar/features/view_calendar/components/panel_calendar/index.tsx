import { cn } from "@/utilities";
import { SelectorDayCalendar, SoonEvents } from "../";
import { CalendarPlusIcon, PanelLeftClose } from "lucide-react";
import {
  ScrollArea,
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  Button,
  SelectTrigger,
  Select,
  SelectValue,
  ButtonGroup,
  SelectItem,
  SelectContent,
  SelectGroup,
} from "arxatec-ui";
import { VIEW_TYPE, VIEW_TYPE_LABEL, type ViewType } from "../../types";

interface Props {
  date: Date | undefined;
  setDate: (date: Date) => void;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
  width: number;
  view: ViewType;
  setView: (view: ViewType) => void;
  onCreateEvent: () => void;
}

const PanelContent: React.FC<{
  date: Date | undefined;
  setDate: (date: Date) => void;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
  view: ViewType;
  setView: (view: ViewType) => void;
  onCreateEvent: () => void;
}> = ({
  date,
  setDate,
  panelOpen,
  setPanelOpen,
  view,
  setView,
  onCreateEvent,
}) => {
  return (
    <ScrollArea className="h-full">
      <div className="">
        <div className="px-2 pt-2">
          <Button
            variant="secondary"
            className="flex xl:hidden size-7 items-center justify-center"
            onClick={() => setPanelOpen(!panelOpen)}
          >
            <PanelLeftClose className="size-4" />
          </Button>
        </div>
        <div className="p-2 w-full">
          <ButtonGroup orientation="vertical" className="w-full">
            <Button size="sm" className="w-full" onClick={onCreateEvent}>
              <CalendarPlusIcon />
              Crear evento
            </Button>
            <Select value={view} onValueChange={(v) => setView(v as ViewType)}>
              <SelectTrigger
                size="sm"
                className="w-full text-center justify-center items-center"
              >
                <SelectValue placeholder="Selecciona una vista" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Object.values(VIEW_TYPE).map((viewType) => (
                    <SelectItem key={viewType} value={viewType}>
                      {VIEW_TYPE_LABEL[viewType]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </ButtonGroup>
        </div>
        <div className="px-2 pb-2">
          <SelectorDayCalendar date={date} setDate={setDate} />
          <SoonEvents />
        </div>
      </div>
    </ScrollArea>
  );
};

export const PanelCalendar: React.FC<Props> = ({
  date,
  setDate,
  panelOpen,
  setPanelOpen,
  width,
  view,
  setView,
  onCreateEvent,
}) => {
  const isMobile = width < 1280;

  if (isMobile) {
    return (
      <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
        <SheetContent
          side="left"
          className="w-80 max-w-xs p-0 [&>button]:hidden"
        >
          <SheetTitle className="sr-only">Panel de calendario</SheetTitle>
          <SheetDescription className="sr-only">
            Panel lateral para seleccionar fechas y ver eventos próximos
          </SheetDescription>
          <PanelContent
            date={date}
            setDate={setDate}
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
            view={view}
            setView={setView}
            onCreateEvent={onCreateEvent}
          />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      className={cn(
        "w-80 max-w-xs flex-none border-r border-muted bg-card fixed top-0 h-screen transition-all duration-300 z-50",
        panelOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <PanelContent
        date={date}
        setDate={setDate}
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        view={view}
        setView={setView}
        onCreateEvent={onCreateEvent}
      />
    </div>
  );
};
