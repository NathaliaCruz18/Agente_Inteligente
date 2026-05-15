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
import { Loader2, ClockPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { useCreateTimeline } from "./hooks";
import type { CreateTimelineFormValues } from "./types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateTimelineSheet: React.FC<Props> = ({
  open,
  onOpenChange,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTimelineFormValues>({
    defaultValues: {
      precision: "day",
      participants: "",
    },
  });
  const { onSubmit, isPending } = useCreateTimeline(() => {
    handleClose();
  });

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Crear situación</SheetTitle>
          <SheetDescription className="sr-only">
            Crea una nueva situación para la cronología del caso.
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
              />
              <FormInput
                optional
                name="participants"
                label="Participantes"
                placeholder="Separados por comas"
                register={register}
                errors={errors}
                size="sm"
              />
              <FormInput
                optional
                name="evidence"
                label="Evidencia / referencia"
                placeholder="Ej. Convenio Regulador Divorcio Torres Gonzalez.pdf - p.1"
                register={register}
                errors={errors}
                size="sm"
              />
              <FormInput
                optional
                name="page"
                label="Página"
                type="number"
                register={register}
                errors={errors}
                size="sm"
              />
            </div>
          </form>
        </ScrollArea>
        <SheetFooter>
          <Button
            type="submit"
            disabled={isPending}
            onClick={handleSubmit(onSubmit)}
            size="sm"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ClockPlus className="size-4" />
            )}
            {isPending ? "Creando situación..." : "Crear situación"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
