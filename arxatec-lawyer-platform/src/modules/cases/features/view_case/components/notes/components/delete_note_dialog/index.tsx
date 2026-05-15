import {
  Dialog,
  DialogTitle,
  DialogHeader,
  DialogContent,
  DialogDescription,
  DialogFooter,
  Button,
} from "arxatec-ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteNote } from "../../services";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useCaseParams } from "@/modules/cases/hooks";

interface Props {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export const DeleteNoteDialog: React.FC<Props> = ({
  id,
  open,
  onOpenChange,
}) => {
  const { caseId, workspaceId } = useCaseParams();
  const queryClient = useQueryClient();
  const { mutate: deleteNoteMutation, isPending } = useMutation({
    mutationFn: (id: string) => deleteNote(workspaceId!, id),
  });

  const onSuccess = () => {
    onOpenChange(false);
    toast.success("Nota eliminada correctamente");
    queryClient.invalidateQueries({
      queryKey: ["notes", workspaceId, caseId],
    });
  };

  const onError = (error: Error) => {
    toast.error("Error al eliminar nota", {
      description: error.message,
    });
  };

  const onSubmit = () => {
    deleteNoteMutation(id, {
      onSuccess,
      onError,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar nota</DialogTitle>
          <DialogDescription>
            Estás seguro de querer eliminar esta nota? Esta acción no puede ser
            deshecha.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={onSubmit}
            disabled={isPending}
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {isPending ? "Eliminando nota..." : "Eliminar nota"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
