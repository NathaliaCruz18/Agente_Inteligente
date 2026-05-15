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
import { deleteExpense } from "../../services";
import { toast } from "sonner";
import { useFinancesParams } from "@/modules/finances/hooks";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}
export const DeleteExpenseDialog: React.FC<Props> = ({
  isOpen,
  onClose,
  id,
}) => {
  const { workspaceId } = useFinancesParams();
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: async () => deleteExpense(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finances-summary"] });
    },
  });

  const handleDelete = async () => {
    toast.promise(mutateAsync(), {
      loading: "Eliminando gasto...",
      success: "Gasto eliminado con éxito",
      error: "Error al eliminar el gasto",
    });
    onClose();
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar gasto</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar este gasto? Esta acción no se
            puede deshacerse.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button size="sm" onClick={onClose} variant="outline">
            Cancelar
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete}>
            Eliminar gasto
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
