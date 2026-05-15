import {
  Label,
  Button,
  Calendar,
  Popover,
  PopoverTrigger,
  PopoverContent,
  ScrollArea,
} from "arxatec-ui";
import { Controller, type UseFormReturn } from "react-hook-form";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { CreateEventType } from "../../types";
import { cn, convertTo12Hour } from "@/utilities";
import { useEffect, useMemo, useState, useRef } from "react";
import { Clock } from "lucide-react";
import { getCurrentTime, timeSlots } from "../../utils";

interface Props {
  form: UseFormReturn<CreateEventType>;
  defaultStartTime?: string;
  defaultEndTime?: string;
}

export const EventDateTimeFields: React.FC<Props> = ({
  form,
  defaultEndTime,
  defaultStartTime,
}) => {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const watchedDate = watch("date");
  const watchedStartTime = watch("start_time");
  const watchedEndTime = watch("end_time");

  const [isStartTimeOpen, setIsStartTimeOpen] = useState(false);
  const [isEndTimeOpen, setIsEndTimeOpen] = useState(false);

  const hasSetDefaults = useRef(false);

  useEffect(() => {
    if (!hasSetDefaults.current) {
      if (defaultStartTime) {
        const time12Hour = convertTo12Hour(defaultStartTime);
        setValue("start_time", time12Hour, { shouldValidate: false });
      } else if (!watchedStartTime) {
        const currentTime = getCurrentTime();
        setValue("start_time", currentTime, { shouldValidate: false });
      }

      if (defaultEndTime) {
        const time12Hour = convertTo12Hour(defaultEndTime);
        setValue("end_time", time12Hour, { shouldValidate: false });
      }

      hasSetDefaults.current = true;
    }
  }, []);

  const availableEndTimes = useMemo(() => {
    if (!watchedStartTime) return timeSlots;

    const startIndex = timeSlots.indexOf(watchedStartTime);
    if (startIndex === -1) return timeSlots;

    return timeSlots.slice(startIndex + 1);
  }, [watchedStartTime]);

  useEffect(() => {
    if (watchedStartTime && watchedEndTime) {
      const startIndex = timeSlots.indexOf(watchedStartTime);
      const endIndex = timeSlots.indexOf(watchedEndTime);

      if (endIndex <= startIndex) {
        const nextSlot = timeSlots[startIndex + 1];
        if (nextSlot) {
          setValue("end_time", nextSlot);
        }
      }
    }
  }, [watchedStartTime]);

  return (
    <div className="grid md:grid-cols-3 gap-4 items-start">
      <div>
        <Label className="mb-2 block">Fecha del evento</Label>
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal bg-card",
                    errors.date && "border-rose-500/10! border!"
                  )}
                >
                  {watchedDate ? (
                    format(watchedDate, "dd 'de' MMMM 'del' yyyy", {
                      locale: es,
                    })
                  ) : (
                    <span className="text-muted-foreground">
                      Seleccionar fecha
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={field.onChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          )}
        />
        {errors.date && (
          <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>
        )}
      </div>

      <div>
        <Label className="mb-2 block">Hora de inicio</Label>
        <Controller
          name="start_time"
          control={control}
          render={({ field }) => (
            <Popover open={isStartTimeOpen} onOpenChange={setIsStartTimeOpen}>
              <PopoverTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal bg-card",
                    errors.start_time && "border-rose-500/10! border!"
                  )}
                >
                  <Clock className="mr-2 h-4 w-4" />
                  {field.value || (
                    <span className="text-muted-foreground">
                      Seleccionar hora
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <ScrollArea className="h-[200px] w-[120px]">
                  <div
                    className="p-1"
                    onWheel={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => {
                          field.onChange(time);
                          setIsStartTimeOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2 text-sm rounded-sm hover:bg-accent hover:text-accent-foreground transition-colors",
                          field.value === time &&
                            "bg-accent text-accent-foreground font-medium"
                        )}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </PopoverContent>
            </Popover>
          )}
        />
        {errors.start_time && (
          <p className="text-red-500 text-sm mt-1">
            {errors.start_time.message}
          </p>
        )}
      </div>

      <div>
        <Label className="mb-2 block">Hora de fin</Label>
        <Controller
          name="end_time"
          control={control}
          render={({ field }) => {
            // Calculate the duration between start_time and each end_time
            const calculateDuration = (endTime: string) => {
              if (!watchedStartTime) return "";

              const startIndex = timeSlots.indexOf(watchedStartTime);
              const endIndex = timeSlots.indexOf(endTime);

              if (startIndex === -1 || endIndex === -1) return "";

              const diffSlots = endIndex - startIndex;
              const totalMinutes = diffSlots * 15;

              if (totalMinutes < 60) {
                return `(${totalMinutes} mins)`;
              }

              const hours = Math.floor(totalMinutes / 60);
              const minutes = totalMinutes % 60;

              if (minutes === 0) {
                return `(${hours} ${hours === 1 ? "hr" : "hrs"})`;
              }

              return `(${hours} ${hours === 1 ? "hr" : "hrs"} ${minutes} mins)`;
            };

            return (
              <Popover open={isEndTimeOpen} onOpenChange={setIsEndTimeOpen}>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal bg-card",
                      errors.end_time && "border-rose-500/10! border!"
                    )}
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    {field.value || (
                      <span className="text-muted-foreground">
                        Seleccionar hora
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <ScrollArea className="h-[200px] w-[180px]">
                    <div
                      className="p-1"
                      onWheel={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      {availableEndTimes.map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => {
                            field.onChange(time);
                            setIsEndTimeOpen(false);
                          }}
                          className={cn(
                            "w-full flex items-center justify-between px-3 py-2 text-sm rounded-sm hover:bg-accent hover:text-accent-foreground transition-colors",
                            field.value === time &&
                              "bg-accent text-accent-foreground font-medium"
                          )}
                        >
                          <span>{time}</span>
                          <span className="text-xs text-muted-foreground ml-2">
                            {calculateDuration(time)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            );
          }}
        />
        {errors.end_time && (
          <p className="text-red-500 text-sm mt-1">{errors.end_time.message}</p>
        )}
      </div>
    </div>
  );
};
