import {
  Dialog,
  DialogTitle,
  DialogHeader,
  DialogContent,
  DialogDescription,
  DialogFooter,
  Button,
} from "arxatec-ui";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useDeleteCase } from "../../hooks";

interface Props {
  caseId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export const DeleteCaseDialog: React.FC<Props> = ({
  caseId,
  open,
  onOpenChange,
  onDeleted,
}) => {
  const { mutateAsync: deleteCaseMutation, isPending } = useDeleteCase();

  const onSubmit = async () => {
    toast.promise(deleteCaseMutation(caseId), {
      success: "Caso eliminado correctamente",
      error: "Error al eliminar el caso",
      loading: "Eliminando caso...",
    });
    onOpenChange(false);
    onDeleted?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar caso</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar este caso archivado? Se
            borrarán datos asociados y esta acción no se puede deshacer.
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
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Eliminando...
              </>
            ) : (
              "Eliminar caso"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
