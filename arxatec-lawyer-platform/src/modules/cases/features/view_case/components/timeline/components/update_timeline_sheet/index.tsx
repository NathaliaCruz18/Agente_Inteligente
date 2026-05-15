import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  FormInput,
  FormTextarea,
} from "arxatec-ui";
import { Loader2, Save, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import type { CaseTimeline } from "@/types";
import type { UpdateTimelineFormValues } from "./types";
import { useUpdateTimeline } from "./hooks";
import { RemoveTimelineDialog } from "../remove_timeline_dialog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  timeline: CaseTimeline | null;
}

export const UpdateTimelineSheet: React.FC<Props> = ({
  open,
  onOpenChange,
  timeline,
}) => {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateTimelineFormValues>();

  useEffect(() => {
    if (timeline && open) {
      reset({
        title: timeline.title,
        description: timeline.description,
        date_iso: timeline.date_iso ?? undefined,
        precision: timeline.precision,
        participants: timeline.participants.join(", "),
        evidence: timeline.evidence ?? undefined,
        page: timeline.page ?? undefined,
        file_id: timeline.file_id ?? undefined,
      });
    }
  }, [timeline, open, reset]);

  const hasTimeline = useMemo(() => !!timeline, [timeline]);
  const {
    onSubmit,
    isPending: isPendingUpdate,
    reset: resetMutation,
  } = useUpdateTimeline(
    {
      timeline,
    },
    () => {
      handleClose();
    }
  );

  const handleClose = () => {
    reset();
    resetMutation();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Editar situación</SheetTitle>
          <SheetDescription className="sr-only">
            Actualiza los datos de la situación seleccionada.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-7.6rem)]">
          <form>
            <div className="px-4 pt-4 pb-4 space-y-4 flex-1">
              <FormInput
                name="title"
                label="Título"
                placeholder="Ej. Presentación de demanda"
                register={register}
                errors={errors}
                size="sm"
                disabled={!hasTimeline}
              />
              <FormTextarea
                name="description"
                label="Descripción"
                placeholder="Describe brevemente la situación..."
                className="h-[150px]"
                register={register}
                errors={errors}
              />
              <FormInput
                optional
                name="date_iso"
                label="Fecha (ISO)"
                placeholder="Ej. 2025-10-13"
                register={register}
                errors={errors}
                size="sm"
                disabled={!hasTimeline}
              />
              <FormInput
                optional
                name="participants"
                label="Participantes"
                placeholder="Separados por comas"
                register={register}
                errors={errors}
                size="sm"
                disabled={!hasTimeline}
              />
              <FormInput
                optional
                name="evidence"
                label="Evidencia / referencia"
                placeholder="Ej. Convenio Regulador Divorcio Torres Gonzalez.pdf - p.1"
                register={register}
                errors={errors}
                size="sm"
                disabled={!hasTimeline}
              />
              <FormInput
                optional
                name="page"
                label="Página"
                type="number"
                register={register}
                errors={errors}
                size="sm"
                disabled={!hasTimeline}
              />
            </div>
          </form>
        </ScrollArea>
        <SheetFooter className="flex flex-row items-center gap-2">
          <Button
            type="submit"
            disabled={isPendingUpdate || !hasTimeline}
            onClick={handleSubmit(onSubmit)}
            size="sm"
          >
            {isPendingUpdate ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isPendingUpdate ? "Guardando cambios..." : "Guardar cambios"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={isPendingUpdate || !hasTimeline}
            onClick={() => setOpenDeleteDialog(true)}
            size="sm"
          >
            <Trash2 className="size-4" />
            Eliminar situación
          </Button>
        </SheetFooter>
        {timeline && (
          <RemoveTimelineDialog
            id={timeline.id}
            open={openDeleteDialog}
            onOpenChange={setOpenDeleteDialog}
            beforeRemove={handleClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
};
