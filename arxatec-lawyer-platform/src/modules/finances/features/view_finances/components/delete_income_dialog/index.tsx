import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { toast } from "sonner";
import { deleteIncome } from "../../services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useFinancesParams } from "@/modules/finances/hooks";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

export const DeleteIncomeDialog: React.FC<Props> = ({
  isOpen,
  onClose,
  id,
}) => {
  const queryClient = useQueryClient();
  const { workspaceId } = useFinancesParams();
  const { mutateAsync } = useMutation({
    mutationFn: async () => deleteIncome(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finances-summary"] });
    },
  });

  const handleDelete = async () => {
    toast.promise(mutateAsync(), {
      loading: "Eliminando ingreso...",
      success: "Ingreso eliminado con éxito",
      error: "Error al eliminar el ingreso",
    });
    onClose();
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar ingreso</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar este ingreso? Esta acción no se
            puede deshacerse.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button size="sm" onClick={onClose} variant="outline">
            Cancelar
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete}>
            Eliminar ingreso
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
