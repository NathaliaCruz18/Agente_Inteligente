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
  Label,
  DescriptionMarkdownEditor,
} from "arxatec-ui";
import type { CreateNoteRequest } from "../../types";
import { createNoteSchema } from "../../schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { cn } from "@/utilities";
import { FilePlus, Loader2 } from "lucide-react";
import { createNote } from "../../services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCaseParams } from "@/modules/cases/hooks";

interface Props {
  isSheetOpen: boolean;
  setIsSheetOpen: (isSheetOpen: boolean) => void;
}
export const CreateNoteSheet: React.FC<Props> = ({
  isSheetOpen,
  setIsSheetOpen,
}) => {
  const { caseId, workspaceId } = useCaseParams();
  const queryClient = useQueryClient();
  const {
    register,
    control,
    formState: { errors },
    reset,
    handleSubmit,
  } = useForm<CreateNoteRequest>({
    resolver: zodResolver(createNoteSchema),
  });

  const { mutate: createNoteMutation, isPending } = useMutation({
    mutationFn: (data: CreateNoteRequest) =>
      createNote(workspaceId!, caseId!, data),
  });
  const onSuccess = () => {
    queryClient.invalidateQueries({
      queryKey: ["notes", workspaceId, caseId],
    });
    toast.success("Nota creada correctamente", {
      description: "La nota ha sido creada correctamente",
    });
    setIsSheetOpen(false);
    reset();
  };

  const onError = (error: Error) =>
    toast.error("Error al crear nota", {
      description: error.message,
    });

  const onSubmit = (data: CreateNoteRequest) =>
    createNoteMutation(data, {
      onSuccess,
      onError,
    });

  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Crear nota</SheetTitle>
          <SheetDescription className="sr-only">
            Aquí puedes crear una nueva nota para tu caso.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-6.5rem)]">
          <form>
            <div className="px-4 pt-4 pb-4 space-y-4 flex-1">
              <FormInput
                optional
                name="title"
                label="Título"
                placeholder="Ej. Reunión con el cliente"
                register={register}
                errors={errors}
                size="sm"
              />
              <div className="grid gap-2">
                <Label className="flex items-center gap-2" htmlFor="content">
                  Contenido
                </Label>
                <Controller
                  name="content"
                  control={control}
                  render={({ field }) => (
                    <DescriptionMarkdownEditor
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      placeholder="Escribe tu nota aquí..."
                      editorClassName="min-h-[450px] text-sm"
                      className={cn(
                        "dark:bg-input/30 bg-card text-sm",
                        errors.content && "border-rose-500/10"
                      )}
                    />
                  )}
                />
                {errors.content ? (
                  <p className="text-sm text-rose-500">
                    {errors.content.message}
                  </p>
                ) : null}
              </div>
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
              <FilePlus className="size-4" />
            )}
            {isPending ? "Creando nota..." : "Crear nota"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
