import {
  Button,
  Calendar,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Label,
} from "arxatec-ui";
import { type FC, useState, useEffect, useMemo } from "react";
import { Play, Pause, Clock, CalendarIcon } from "lucide-react";
import { format, parse, addMinutes, startOfDay, isAfter } from "date-fns";
import { es } from "date-fns/locale";
import { useTaskTimeTracking } from "../update_task_sheet/hooks";
import { type TaskTimeLog } from "../../services";
import { cn } from "@/utilities";

interface Props {
  taskId?: string;
}

const generateTimeOptions = () => {
  const options: string[] = [];
  const baseDate = startOfDay(new Date());
  for (let i = 0; i < 24 * 4; i++) {
    options.push(format(addMinutes(baseDate, i * 15), "hh:mm a"));
  }
  return options;
};

const roundToNext15 = (date: Date) => {
  const minutes = date.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 15) * 15;
  const newDate = new Date(date);
  newDate.setMinutes(roundedMinutes, 0, 0);
  return newDate;
};

const parseDurationToSeconds = (input: string): number => {
  if (!input) return 0;

  const cleanInput = input.toLowerCase().trim();

  if (/^\d+(\.\d+)?$/.test(cleanInput)) {
    return parseFloat(cleanInput) * 3600;
  }

  let seconds = 0;
  const hourMatch = cleanInput.match(/(\d+(\.\d+)?)\s*h/);
  const minMatch = cleanInput.match(/(\d+(\.\d+)?)\s*m/);

  // Si no hay h/m pero hay espacio (ej: "1 30") -> asumir h m
  if (!hourMatch && !minMatch && cleanInput.includes(" ")) {
    const parts = cleanInput.split(/\s+/);
    if (parts[0]) seconds += parseFloat(parts[0]) * 3600;
    if (parts[1]) seconds += parseFloat(parts[1]) * 60;
    return seconds;
  }

  if (hourMatch) seconds += parseFloat(hourMatch[1]) * 3600;
  if (minMatch) seconds += parseFloat(minMatch[1]) * 60;

  return seconds;
};

const formatSecondsToDuration = (seconds: number): string => {
  if (seconds <= 0) return "0m";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);

  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
};

export const TimeTracking: FC<Props> = ({ taskId }) => {
  const {
    isActiveInThisTask,
    elapsedSeconds,
    timeLogs,
    startTimer,
    isStarting,
    stopTimer,
    isStopping,
    createManualLog,
    isSavingManual,
  } = useTaskTimeTracking(taskId);

  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [manualTime, setManualTime] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [hasInteracted, setHasInteracted] = useState(false);
  const isUnavailable = !taskId;

  const timeOptions = useMemo(() => generateTimeOptions(), []);

  const [startTime, setStartTime] = useState(() =>
    format(roundToNext15(new Date()), "hh:mm a")
  );
  const [endTime, setEndTime] = useState(() =>
    format(addMinutes(roundToNext15(new Date()), 15), "hh:mm a")
  );

  const filteredEndTimeOptions = useMemo(() => {
    const startIndex = timeOptions.indexOf(startTime);
    if (startIndex === -1) return [];
    return timeOptions.slice(startIndex + 1);
  }, [startTime, timeOptions]);

  useEffect(() => {
    if (filteredEndTimeOptions.length > 0) {
      const currentEnd = parse(endTime, "hh:mm a", new Date());
      const currentStart = parse(startTime, "hh:mm a", new Date());

      if (!isAfter(currentEnd, currentStart)) {
        setEndTime(filteredEndTimeOptions[0]);
      }
    } else {
      setEndTime("");
    }
  }, [startTime, filteredEndTimeOptions, endTime]);

  useEffect(() => {
    if (isPopoverOpen && hasInteracted && startTime && endTime) {
      const start = parse(startTime, "hh:mm a", new Date());
      const end = parse(endTime, "hh:mm a", new Date());
      const diffSeconds = Math.max(0, (end.getTime() - start.getTime()) / 1000);
      setManualTime(formatSecondsToDuration(diffSeconds));
    }
  }, [startTime, endTime, isPopoverOpen, hasInteracted]);

  useEffect(() => {
    if (!isPopoverOpen) {
      setHasInteracted(false);
    }
  }, [isPopoverOpen]);

  useEffect(() => {
    const val = manualTime.trim().toLowerCase();
    if (!val) {
      setSuggestions([]);
      return;
    }

    const suggestionsList: string[] = [];

    if (/^\d+(\.\d+)?$/.test(val)) {
      const num = parseFloat(val);
      suggestionsList.push(`${num}h`);
      if (num < 60) suggestionsList.push(`${num}m`);
    } else if (/^\d+\s*h\s*\d+$/.test(val) || /^\d+\s+\d+$/.test(val)) {
      suggestionsList.push(`${val}m`);
    } else if (/^\d+\s*h$/.test(val)) {
      /* empty */
    }

    setSuggestions(suggestionsList);
  }, [manualTime]);

  const recordedTotalSeconds = useMemo(() => {
    return (
      timeLogs?.reduce(
        (acc: number, log: TaskTimeLog) => acc + (log.duration || 0),
        0
      ) || 0
    );
  }, [timeLogs]);

  const formatTotalTime = (seconds: number) => {
    if (seconds <= 0) return "0m";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);

    if (h > 0) {
      return m > 0 ? `${h}h ${m}m` : `${h}h`;
    }
    return `${m}m`;
  };

  const formatElapsedTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    return `${h.toString().padStart(2, "0")}:${m
      .toString()
      .padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleSaveManual = () => {
    const baseDate = selectedDate || new Date();

    const parsedStart = parse(startTime, "hh:mm a", baseDate);
    const parsedEnd = endTime ? parse(endTime, "hh:mm a", baseDate) : null;

    const durationSeconds = parseDurationToSeconds(manualTime);

    createManualLog(
      {
        time_string: manualTime,
        start_time: parsedStart.toISOString(),
        end_time: parsedEnd?.toISOString(),
        duration: durationSeconds,
      },
      {
        onSuccess: () => {
          setIsPopoverOpen(false);
          setManualTime("");
        },
      }
    );
  };

  return (
    <div className="w-full flex flex-col">
      <Label className="mb-[4px] text-sm text-foreground">
        Registrar tiempo
        <span className="text-xs text-muted-foreground">(Opcional)</span>
      </Label>

      <div className={cn(isUnavailable ? "opacity-60" : "")}>
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="justify-between font-normal w-full px-1! h-8! bg-card!"
              disabled={isUnavailable}
            >
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "size-4 shrink-0 transition-all",
                  isActiveInThisTask
                    ? "bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                    : "text-primary hover:bg-primary/10"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isActiveInThisTask) {
                    stopTimer();
                  } else {
                    startTimer();
                  }
                }}
                disabled={isUnavailable || isStarting || isStopping}
              >
                {isActiveInThisTask ? (
                  <Pause className="size-3 fill-current" />
                ) : (
                  <Play className="size-3 fill-current ml-0.5" />
                )}
              </Button>
              <div className="flex min-w-0 items-center gap-1.5 truncate text-left">
                {isActiveInThisTask ? (
                  <>
                    <span className="truncate text-sm font-semibold tabular-nums text-rose-600">
                      {formatElapsedTime(elapsedSeconds)}
                    </span>
                    <span className="text-[10px] font-normal text-muted-foreground/50">
                      /
                    </span>
                    <span className="truncate text-sm font-normal text-muted-foreground">
                      {formatTotalTime(recordedTotalSeconds)}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="truncate text-sm font-normal text-muted-foreground">
                      {isUnavailable
                        ? "Disponible al guardar el borrador"
                        : formatTotalTime(recordedTotalSeconds)}
                    </span>
                    {!isUnavailable ? null : (
                      <span className="text-[10px] text-muted-foreground">
                        Borrador
                      </span>
                    )}
                  </>
                )}
              </div>
              <Clock
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-colors",
                  isActiveInThisTask ? "text-rose-500" : "text-muted-foreground"
                )}
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[340px] p-0 overflow-hidden "
            align="end"
          >
            <div className="p-3 space-y-2">
              <div className="space-y-2">
                <div className="gap-2">
                  <Label
                    htmlFor="manual-time"
                    className="text-sm font-normal text-muted-foreground"
                  >
                    Duración manual
                  </Label>
                  <div className="relative group/input">
                    <Input
                      id="manual-time"
                      placeholder="Ej. 1h 30m"
                      value={manualTime}
                      onChange={(e) => setManualTime(e.target.value)}
                      className="h-8 border-border/50 bg-background/50 pr-10 text-sm transition-all focus:border-primary/50"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                      <Clock className="h-4 w-4" />
                    </div>

                    {suggestions.length > 0 && (
                      <div className="absolute top-full left-0 w-full mt-1 bg-popover border border-border rounded-md shadow-lg z-50 overflow-hidden animate-in fade-in slide-in-from-top-1">
                        {suggestions.map((s) => (
                          <button
                            key={s}
                            onClick={() => setManualTime(s)}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-accent transition-colors flex items-center justify-between"
                          >
                            <span>{s}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="gap-2">
                  <Label className="text-sm font-normal text-muted-foreground">
                    Fecha de registro
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-full justify-start border-border/50 bg-background/50 text-sm font-normal"
                      >
                        <CalendarIcon className="mr-2 h-3.5 w-3.5 text-primary" />
                        {format(selectedDate, "PPP", { locale: es })}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto p-0 border-none shadow-xl"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => {
                          if (date) {
                            setSelectedDate(date);
                            setHasInteracted(true);
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="gap-2">
                    <Label className="text-sm font-normal text-muted-foreground">
                      Hora inicio
                    </Label>
                    <Select
                      value={startTime}
                      onValueChange={(val) => {
                        setStartTime(val);
                        setHasInteracted(true);
                      }}
                    >
                      <SelectTrigger
                        size="sm"
                        className="h-8 w-full border-border/50 bg-background/50 text-sm"
                      >
                        <SelectValue placeholder="Inicio" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px]">
                        {timeOptions.map((time) => (
                          <SelectItem key={`start-${time}`} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="gap-2">
                    <Label className="text-sm font-normal text-muted-foreground">
                      Hora fin
                    </Label>
                    <Select
                      value={endTime}
                      onValueChange={(val) => {
                        setEndTime(val);
                        setHasInteracted(true);
                      }}
                      disabled={filteredEndTimeOptions.length === 0}
                    >
                      <SelectTrigger
                        size="sm"
                        className="h-8 w-full border-border/50 bg-background/50 text-sm"
                      >
                        <SelectValue placeholder="Fin" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px]">
                        {filteredEndTimeOptions.length > 0 ? (
                          filteredEndTimeOptions.map((time) => (
                            <SelectItem key={`end-${time}`} value={time}>
                              {time}
                            </SelectItem>
                          ))
                        ) : (
                          <div className="p-2 text-[10px] text-muted-foreground text-center">
                            Sin horarios
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end pt-2">
                <Button
                  size="sm"
                  onClick={handleSaveManual}
                  disabled={
                    isSavingManual || (!manualTime && startTime === endTime)
                  }
                  className="shadow-md hover:shadow-lg transition-all px-8 border-none"
                >
                  Guardar registro
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};
