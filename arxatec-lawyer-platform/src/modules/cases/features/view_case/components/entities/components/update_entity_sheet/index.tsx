import {
  AsyncBoundary,
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  SheetDescription,
} from "arxatec-ui";
import { ErrorState, Form, LoadingState } from "./components";
import { useQuery } from "@tanstack/react-query";
import { getEntity } from "./services";
import { Loader2, Save, Trash2 } from "lucide-react";
import { useUpdateEntity } from "./hooks";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { UpdateEntitySchemaType } from "./types";
import { updateEntitySchema } from "./schemas";
import { useCaseParams } from "@/modules/cases/hooks";
import { RemoveEntityDialog } from "../remove_entity_dialog";

interface Props {
  open: boolean;
  onClose: () => void;
  id: string;
}

export const UpdateEntitySheet: React.FC<Props> = ({ open, onClose, id }) => {
  const { workspaceId, caseId } = useCaseParams();
  const [openDeleteEntitySheet, setOpenDeleteEntitySheet] = useState(false);
  const { data, isPending, isError } = useQuery({
    queryKey: ["entity", workspaceId, caseId, id],
    queryFn: () => getEntity(workspaceId!, caseId!, id),
    enabled: !!id && open,
  });

  const form = useForm<UpdateEntitySchemaType>({
    resolver: zodResolver(updateEntitySchema),
  });

  const {
    onSubmit,
    isPending: isPendingSubmit,
    isSuccess,
    reset,
  } = useUpdateEntity(id);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  useEffect(() => {
    if (isSuccess) {
      handleClose();
    }
  }, [isSuccess, handleClose]);

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) handleClose();
      }}
    >
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Actualizar entidad</SheetTitle>
          <SheetDescription className="sr-only">
            Actualiza la entidad para actualizar sus datos.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-2.5rem)]">
          <div className="px-4 pt-2 pb-4">
            <AsyncBoundary
              isLoading={isPending}
              isError={isError}
              data={data}
              LoadingComponent={<LoadingState />}
              ErrorComponent={<ErrorState />}
            >
              {(data) => (
                <Form form={form} onSubmit={onSubmit} defaultValues={data} />
              )}
            </AsyncBoundary>
          </div>
        </ScrollArea>

        <SheetFooter>
          <Button
            disabled={isPendingSubmit}
            size="sm"
            onClick={form.handleSubmit(onSubmit)}
          >
            {isPendingSubmit ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isPendingSubmit ? "Guardando..." : "Guardar entidad"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setOpenDeleteEntitySheet(true);
            }}
            disabled={isPendingSubmit}
          >
            <Trash2 className="size-4" />
            Eliminar entidad
          </Button>
        </SheetFooter>
        <RemoveEntityDialog
          id={id}
          open={openDeleteEntitySheet}
          onOpenChange={setOpenDeleteEntitySheet}
          beforeRemove={handleClose}
        />
      </SheetContent>
    </Sheet>
  );
};
