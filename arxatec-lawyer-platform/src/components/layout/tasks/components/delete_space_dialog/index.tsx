import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { deleteSpace } from "../../services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTasksParams } from "@/modules/tasks/hooks";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const DeleteSpaceDialog: React.FC<Props> = ({ open, setOpen }) => {
  const queryClient = useQueryClient();
  const { workspaceId, spaceId } = useTasksParams();
  const { mutateAsync } = useMutation({
    mutationFn: () => deleteSpace(workspaceId!, spaceId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });

  const onSubmit = () => {
    toast.promise(mutateAsync(), {
      success: "Espacio eliminado correctamente",
      error: "Error al eliminar el espacio",
      loading: "Eliminando espacio...",
    });
    setOpen(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar espacio</DialogTitle>
          <DialogDescription>
            Estás seguro de querer eliminar este espacio? Esta acción no puede
            ser deshecha.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" variant="destructive" onClick={onSubmit}>
            Eliminar espacio
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
