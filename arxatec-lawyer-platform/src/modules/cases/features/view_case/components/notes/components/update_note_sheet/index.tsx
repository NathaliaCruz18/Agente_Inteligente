import {
  AsyncBoundary,
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  Skeleton,
  StatusMessage,
  SheetDescription,
  FormInput,
  Label,
  DescriptionMarkdownEditor,
} from "arxatec-ui";
import type { UpdateNoteRequest } from "../../types";
import { updateNoteSchema } from "../../schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { cn } from "@/utilities";
import { FilePlus, Loader2, NotebookPen } from "lucide-react";
import { getNote, updateNote } from "../../services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useEffect } from "react";
import { useCaseParams } from "@/modules/cases/hooks";

const ErrorState = () => {
  return (
    <div className="p-4">
      <StatusMessage
        title="Error al obtener la nota"
        description="Error al obtener la nota, intenta nuevamente, si el problema persiste, contacta al soporte."
        color="rose"
        size="sm"
        icon={NotebookPen}
      />
    </div>
  );
};

const LoadingState = () => {
  return (
    <div className="p-4">
      <Skeleton className="w-full h-[200px] rounded-md" />
    </div>
  );
};

interface Props {
  id: string;
  isSheetOpen: boolean;
  setIsSheetOpen: (isSheetOpen: boolean) => void;
}
export const UpdateNoteSheet: React.FC<Props> = ({
  id,
  isSheetOpen,
  setIsSheetOpen,
}) => {
  const { caseId, workspaceId } = useCaseParams();
  const {
    data: note,
    isPending: isLoadingNote,
    isError: isErrorNote,
  } = useQuery({
    queryKey: ["note-detail", workspaceId, id],
    queryFn: () => getNote(workspaceId!, id),
    enabled: !!id && !!workspaceId,
  });
  const {
    register,
    control,
    formState: { errors },
    reset,
    handleSubmit,
  } = useForm<UpdateNoteRequest>({
    resolver: zodResolver(updateNoteSchema),
  });
  const queryClient = useQueryClient();

  const { mutate: updateNoteMutation, isPending } = useMutation({
    mutationFn: (data: UpdateNoteRequest) => updateNote(workspaceId!, id, data),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({
      queryKey: ["notes", workspaceId, caseId],
    });
    toast.success("Nota actualizada correctamente");
    setIsSheetOpen(false);
    reset();
  };

  const onError = (error: Error) =>
    toast.error("Error al actualizar nota", {
      description: error.message,
    });

  const onSubmit = (data: UpdateNoteRequest) =>
    updateNoteMutation(data, {
      onSuccess,
      onError,
    });

  useEffect(() => {
    if (note && !isLoadingNote && !isErrorNote)
      reset({
        title: note.title ?? "",
        content: note.content ?? "",
      });
  }, [note]);

  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Actualizar nota</SheetTitle>
          <SheetDescription className="sr-only">
            Actualiza los datos de la nota seleccionada.
          </SheetDescription>
        </SheetHeader>
        <AsyncBoundary
          isLoading={isLoadingNote}
          isError={isErrorNote}
          data={note}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
        >
          {() => (
            <>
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
                            editorClassName="min-h-[150px]"
                            className={cn(
                              "dark:bg-input/30 bg-card",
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
                  {isPending ? "Actualizando nota..." : "Actualizar nota"}
                </Button>
              </SheetFooter>
            </>
          )}
        </AsyncBoundary>
      </SheetContent>
    </Sheet>
  );
};
