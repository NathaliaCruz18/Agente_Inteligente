import { Button, SheetFooter } from "arxatec-ui";
import { Loader2, Save, Trash2 } from "lucide-react";
import type { MouseEventHandler } from "react";

interface UpdateTaskFooterProps {
  onSaveClick: MouseEventHandler<HTMLButtonElement>;
  onDelete: () => void;
  isPending: boolean;
  isDeleting: boolean;
}

export function UpdateTaskFooter({
  onSaveClick,
  onDelete,
  isPending,
  isDeleting,
}: UpdateTaskFooterProps) {
  return (
    <SheetFooter className="p-4 border-t mt-auto">
      <div className="flex w-full gap-2 flex-col">
        <Button
          type="submit"
          className="w-full"
          size="sm"
          onClick={onSaveClick}
          disabled={isPending || isDeleting}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin mr-2" />
          ) : (
            <Save className="size-4 mr-2" />
          )}
          {isPending ? "Actualizando..." : "Actualizar tarea"}
        </Button>

        <Button
          size="sm"
          variant="secondary"
          onClick={onDelete}
          disabled={isDeleting || isPending}
        >
          <Trash2 className="size-4 mr-2" />
          {isDeleting ? "Eliminando..." : "Eliminar tarea"}
        </Button>
      </div>
    </SheetFooter>
  );
}
