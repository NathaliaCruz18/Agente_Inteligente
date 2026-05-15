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
import { deleteWorkspace } from "../../services";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { useWorkspaceStore } from "@/store";
import { useNavigate } from "react-router-dom";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  workspaceId: string;
}

export const RemoveWorkspaceDialog: React.FC<Props> = ({
  open,
  setOpen,
  workspaceId,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const deleteWorkspaceFromStore = useWorkspaceStore((s) => s.deleteWorkspace);
  const { mutateAsync } = useMutation({
    mutationFn: () => deleteWorkspace(workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["workspace-bootstrap"] });
      localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);
      deleteWorkspaceFromStore();
      navigate("/");
    },
  });

  const onSubmit = () => {
    toast.promise(mutateAsync(), {
      loading: "Eliminando organización...",
      success: "Organización eliminada correctamente",
      error: "Error al eliminar la organización",
    });
    setOpen(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar organización</DialogTitle>
          <DialogDescription>
            Estás seguro de querer eliminar esta organización? Esta acción no
            puede ser deshecha. Todos los datos de la organización serán
            eliminados permanentemente.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button variant="destructive" size="sm" onClick={onSubmit}>
            Eliminar organización
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
