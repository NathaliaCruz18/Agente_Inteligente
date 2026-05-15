import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogFooter,
  Button,
} from "arxatec-ui";
import { useDeleteCustomField } from "../../hooks";
import { useClientsParams } from "@/modules/contacts/hooks";
import type { ContactCustomFieldItem } from "@/types";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  field: ContactCustomFieldItem;
}

export const DeleteCustomFieldDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  contactId,
  field,
}) => {
  const { workspaceId } = useClientsParams();
  const deleteMutation = useDeleteCustomField({
    workspaceId,
    contactId,
  });

  const handleDelete = () => {
    if (!field?.id) return;
    toast.promise(deleteMutation.mutateAsync(field.id), {
      success: "Campo personalizado eliminado correctamente.",
      error: "No se pudo eliminar el campo personalizado.",
      loading: "Eliminando campo personalizado...",
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar campo personalizado</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de querer eliminar este campo personalizado? Esta
            acción no puede ser deshecha.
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
            onClick={handleDelete}
          >
            Eliminar campo personalizado
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
