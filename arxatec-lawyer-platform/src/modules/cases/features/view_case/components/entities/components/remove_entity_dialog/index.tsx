import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
} from "arxatec-ui";
import { useRemoveEntity } from "./hooks";
import { Loader2 } from "lucide-react";

interface Props {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beforeRemove?: () => void;
}

export const RemoveEntityDialog: React.FC<Props> = ({
  id,
  open,
  onOpenChange,
  beforeRemove,
}) => {
  const { handleRemoveEntity, isPending } = useRemoveEntity();
  const handleRemoveEntityClick = () => {
    beforeRemove?.();
    handleRemoveEntity(id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar entidad</DialogTitle>
          <DialogDescription>
            Estás seguro de querer eliminar esta entidad? Esta acción no puede
            ser deshecha.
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
            onClick={handleRemoveEntityClick}
            disabled={isPending}
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {isPending ? "Eliminando entidad..." : "Eliminar entidad"}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
