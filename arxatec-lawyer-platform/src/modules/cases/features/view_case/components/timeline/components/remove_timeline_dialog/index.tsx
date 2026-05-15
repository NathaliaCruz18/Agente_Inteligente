import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { Loader2 } from "lucide-react";
import { useRemoveTimeline } from "./hooks";

interface Props {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beforeRemove?: () => void;
}

export const RemoveTimelineDialog: React.FC<Props> = ({
  id,
  open,
  onOpenChange,
  beforeRemove,
}) => {
  const { handleRemoveTimeline, isPending } = useRemoveTimeline();

  const handleRemoveClick = () => {
    beforeRemove?.();
    handleRemoveTimeline(id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar situación</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de querer eliminar esta situación? Esta acción no
            puede ser deshecha.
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
            onClick={handleRemoveClick}
            disabled={isPending}
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {isPending ? "Eliminando situación..." : "Eliminar situación"}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
