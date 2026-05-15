import {
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  ScrollArea,
  Label,
  Skeleton,
  AsyncBoundary,
  StatusMessage,
  SheetDescription,
  FormInput,
  DescriptionMarkdownEditor,
} from "arxatec-ui";
import { CalendarOff, CalendarPlus, Loader2, Trash2Icon } from "lucide-react";
import { ColorPicker } from "../color_picker";
import { EventDateTimeFields } from "../event_date_time_fields";
import { useUpdateEvent, useUpdateEventForm } from "../../hooks";
import type { UpdateEventRequest, UpdateEventType } from "../../types";
import {
  combineDateAndTime,
  getHour,
  convertTo12Hour,
  parseDateOnlyFromIso,
} from "@/utilities";
import { ReminderInput, RemoveEventDialog } from "..";
import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { cn } from "@/utilities";
import { useQuery } from "@tanstack/react-query";
import { getEventById } from "../../services";
import type { CalendarColor } from "@/types";
import { CaseSelect } from "@/components/shared";
import { useCalendarParams } from "@/modules/calendar/hooks";

interface Props {
  id?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const LoadingState = () => {
  return (
    <div className="px-4 mt-4">
      <Skeleton className="w-full h-[200px]"></Skeleton>
    </div>
  );
};

export const ErrorState = () => {
  return (
    <div className="px-4 mt-4">
      <StatusMessage
        title="Error al cargar el evento"
        description="Error al cargar el evento, intenta nuevamente, si el problema persiste, contacta al soporte."
        color="rose"
        icon={CalendarOff}
      />
    </div>
  );
};

export const UpdateEventSheet: React.FC<Props> = ({
  id,
  open,
  onOpenChange,
}) => {
  const [openDeleteEventSheet, setOpenDeleteEventSheet] = useState(false);
  const { workspaceId } = useCalendarParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["event-detail", workspaceId, id],
    queryFn: () => getEventById(workspaceId!, id as string),
    enabled: !!id && open,
  });
  const form = useUpdateEventForm();
  const watchedColor = form.watch("color");

  const onSubmit = (data: UpdateEventType) => {
    const updateEventRequest: UpdateEventRequest = {
      title: data.title,
      start_date: combineDateAndTime(data.date, data.start_time),
      end_date: combineDateAndTime(data.date, data.end_time),
      location: data.location,
      case_id: data.case_id,
      reminder_minutes: data.reminder_minutes ?? undefined,
      description: data.description,
      color: data.color as CalendarColor,
    };
    updateEventMutation(updateEventRequest);
  };

  const { mutate: updateEventMutation, isPending: isUpdatingEvent } =
    useUpdateEvent(id!, () => onOpenChange(false), form.reset);

  useEffect(() => {
    if (data && !isPending && !isError) {
      form.reset({
        title: data.title,
        date: parseDateOnlyFromIso(data.start_date),
        start_time: convertTo12Hour(getHour(data.start_date)),
        end_time: convertTo12Hour(getHour(data.end_date)),
        location: data.location ?? "",
        description: data.description ?? "",
        reminder_minutes: data.reminder_minutes ?? 30,
        case_id: data.case_id,
        color: data.color as CalendarColor,
      });
    }
  }, [data, isPending, isError]);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0! md:max-w-[720px]!">
        <SheetHeader>
          <SheetTitle>Actualizar evento</SheetTitle>
          <SheetDescription className="sr-only">
            Actualiza los datos del evento seleccionado.
          </SheetDescription>
        </SheetHeader>
        <AsyncBoundary
          isLoading={isPending}
          isError={isError}
          data={data}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
        >
          {(data) => (
            <ScrollArea className="h-[calc(100vh-9.5rem)]">
              <div className="space-y-4 px-4 pt-4 pb-4">
                <FormInput
                  size="sm"
                  label="Fecha del evento"
                  name="title"
                  placeholder="Ej. Reunión con el cliente"
                  register={form.register}
                  errors={form.formState.errors}
                />

                <CaseSelect<UpdateEventType>
                  size="sm"
                  name="case_id"
                  isOptional
                  tooltip="Un evento asociado a un caso se sincronizará con el caso. Cada caso puede tener un evento asociado, pero no es obligatorio."
                  control={form.control}
                  errors={form.formState.errors}
                  defaultValue={data?.case_id}
                />

                <EventDateTimeFields
                  defaultStartTime={getHour(data.start_date)}
                  defaultEndTime={getHour(data.end_date)}
                  form={form}
                />

                <div className="grid md:grid-cols-3 gap-4 items-start">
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
                        disabled={isUpdatingEvent}
                        editorClassName="min-h-[100px]"
                        className={cn(
                          form.formState.errors.description &&
                            "border-rose-500/10"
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
          )}
        </AsyncBoundary>
        <SheetFooter>
          <Button
            className="w-full"
            type="submit"
            size="sm"
            disabled={isUpdatingEvent}
            onClick={form.handleSubmit(onSubmit)}
          >
            {isUpdatingEvent ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CalendarPlus />
            )}
            {isUpdatingEvent ? "Actualizando evento..." : "Actualizar evento"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setOpenDeleteEventSheet(true)}
          >
            <Trash2Icon />
            Eliminar evento
          </Button>
          <RemoveEventDialog
            id={id as string}
            open={openDeleteEventSheet}
            onOpenChange={setOpenDeleteEventSheet}
            beforeRemove={() => onOpenChange(false)}
          />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
