import {
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  ScrollArea,
  Label,
  SheetDescription,
  FormInput,
  DescriptionMarkdownEditor,
} from "arxatec-ui";
import { CalendarPlus, Loader2 } from "lucide-react";
import { ColorPicker } from "../color_picker";
import { EventDateTimeFields } from "../event_date_time_fields";
import { useCreateEvent, useCreateEventForm } from "../../hooks";
import type {
  CreateEventRequest,
  CreateEventType,
  TimeSlotType,
} from "../../types";
import { combineDateAndTime } from "@/utilities";
import { useEffect } from "react";
import { Controller } from "react-hook-form";
import { cn } from "@/utilities";
import { ReminderInput } from "..";
import type { CalendarColor } from "@/types";
import { CaseSelect } from "@/components/shared";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  timeSlot?: TimeSlotType | null;
  date?: Date;
  caseId?: string;
}

export const CreateEventSheet: React.FC<Props> = ({
  open,
  onOpenChange,
  timeSlot,
  date,
  caseId,
}) => {
  const form = useCreateEventForm();
  const watchedColor = form.watch("color");

  const { mutate: createEventMutation, isPending: isCreatingEvent } =
    useCreateEvent(() => onOpenChange(false), form.reset);

  const onSubmit = (data: CreateEventType) => {
    const createEventRequest: CreateEventRequest = {
      title: data.title,
      start_date: combineDateAndTime(data.date, data.start_time),
      end_date: combineDateAndTime(data.date, data.end_time),
      location: data.location,
      description: data.description,
      case_id: data.case_id || caseId || undefined,
      reminder_minutes: data.reminder_minutes,
      color: data.color as CalendarColor,
    };

    createEventMutation(createEventRequest);
  };

  useEffect(() => {
    if (timeSlot) {
      form.setValue("start_time", timeSlot.startTime);
      form.setValue("end_time", timeSlot.endTime);
      form.setValue("date", date ?? new Date());
      return;
    }

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();

    const roundedMinutes = Math.ceil(currentMinutes / 15) * 15;
    let startHour = currentHour;
    let startMinutes = roundedMinutes;

    if (roundedMinutes === 60) {
      startHour = currentHour + 1;
      startMinutes = 0;
    }

    const endHour = startHour + 1;
    const endMinutes = startMinutes;

    const startPeriod = startHour >= 12 ? "pm" : "am";
    const start12Hour =
      startHour === 0 ? 12 : startHour > 12 ? startHour - 12 : startHour;

    const endPeriod = endHour >= 12 ? "pm" : "am";
    const end12Hour =
      endHour === 0 ? 12 : endHour > 12 ? endHour - 12 : endHour;

    const startTimeFormatted = `${start12Hour
      .toString()
      .padStart(
        2,
        "0",
      )}:${startMinutes.toString().padStart(2, "0")}${startPeriod}`;

    const endTimeFormatted = `${end12Hour
      .toString()
      .padStart(2, "0")}:${endMinutes.toString().padStart(2, "0")}${endPeriod}`;

    form.setValue("start_time", startTimeFormatted);
    form.setValue("end_time", endTimeFormatted);
    form.setValue("date", now);
  }, [timeSlot, date, form]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0! md:max-w-[720px]!">
        <SheetHeader>
          <SheetTitle>Crear evento</SheetTitle>
          <SheetDescription className="sr-only">
            Crea un nuevo evento para que se pueda asociar a un caso.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-6.8rem)]">
          <div className="space-y-4 px-4 pt-4 pb-4">
            <FormInput
              size="sm"
              label="Título del evento"
              name="title"
              placeholder="Ej. Reunión con el cliente"
              register={form.register}
              errors={form.formState.errors}
            />

            {!caseId && (
              <CaseSelect<CreateEventType>
                size="sm"
                isOptional
                tooltip="Un evento asociado a un caso se sincronizará con el caso. Cada caso puede tener un evento asociado, pero no es obligatorio."
                name="case_id"
                control={form.control}
                errors={form.formState.errors}
              />
            )}

            <EventDateTimeFields
              form={form}
              defaultEndTime={form.getValues("end_time")}
              defaultStartTime={form.getValues("start_time")}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <FormInput
                optional
                size="sm"
                label="Ubicación"
                name="location"
                placeholder="Ej. Oficina, Casa, etc."
                register={form.register}
                errors={form.formState.errors}
              />

              <ColorPicker
                control={form.control}
                errors={form.formState.errors}
                watchedColor={watchedColor as CalendarColor}
              />

              <ReminderInput
                register={form.register}
                errors={form.formState.errors}
              />
            </div>

            <div>
              <Label
                className="mb-2 flex items-center gap-2"
                htmlFor="description"
              >
                Descripción
                <span className="text-xs text-muted-foreground">
                  {" "}
                  (Opcional)
                </span>
              </Label>

              <Controller
                name="description"
                control={form.control}
                render={({ field }) => (
                  <DescriptionMarkdownEditor
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    placeholder="Ej. Notas del evento, orden del día..."
                    editorClassName="min-h-[100px]"
                    className={cn(
                      form.formState.errors.description && "border-rose-500/10",
                    )}
                  />
                )}
              />

              {form.formState.errors.description && (
                <p className="text-sm text-rose-500 mt-2">
                  {form.formState.errors.description.message as string}
                </p>
              )}
            </div>
          </div>
        </ScrollArea>

        <SheetFooter>
          <Button
            className="w-full"
            type="submit"
            size="sm"
            disabled={isCreatingEvent}
            onClick={form.handleSubmit(onSubmit)}
          >
            {isCreatingEvent ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CalendarPlus />
            )}
            {isCreatingEvent ? "Creando evento..." : "Crear evento"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
