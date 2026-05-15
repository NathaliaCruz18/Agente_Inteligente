import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteColumn } from "../../services";
import { useTasksParams } from "@/modules/tasks/hooks";

interface Props {
  columnId: string;
  columnTitle: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}
export const DeleteColumnDialog: React.FC<Props> = ({
  columnId,
  columnTitle,
  open,
  setOpen,
}) => {
  const queryClient = useQueryClient();
  const { workspaceId } = useTasksParams();
  const { mutateAsync } = useMutation({
    mutationFn: (columnId: string) => deleteColumn(workspaceId!, columnId),
  });

  const onSuccessDelete = () => {
    queryClient.invalidateQueries({ queryKey: ["columns"] });
  };

  const handleDelete = () => {
    toast.promise(
      mutateAsync(columnId, {
        onSuccess: onSuccessDelete,
      }),
      {
        success: "Columna eliminada exitosamente.",
        error: "Error al eliminar la columna.",
        loading: "Eliminando columna...",
      }
    );
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar columna "{columnTitle}"</DialogTitle>
          <DialogDescription>
            Esta acción es irreversible. ¿Estás seguro de que deseas continuar?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete}>
            Eliminar columna
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
