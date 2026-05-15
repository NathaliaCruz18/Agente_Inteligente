import { Button, SheetFooter } from "arxatec-ui";
import { ListPlus, Loader2 } from "lucide-react";
import type { MouseEventHandler } from "react";
import type { CreateTaskDraftPayload } from "../../../../services";

interface CreateTaskFooterProps {
  onClick: MouseEventHandler<HTMLButtonElement>;
  isPendingDraft: boolean;
  isErrorDraft: boolean;
  draftData: CreateTaskDraftPayload | undefined;
  isCreating: boolean;
}

export function CreateTaskFooter({
  onClick,
  isPendingDraft,
  isErrorDraft,
  draftData,
  isCreating,
}: CreateTaskFooterProps) {
  return (
    <SheetFooter className="mt-auto border-t p-4 px-4">
      <Button
        type="submit"
        size="sm"
        className="w-full"
        onClick={onClick}
        disabled={isPendingDraft || isErrorDraft || !draftData || isCreating}
      >
        {isCreating ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <ListPlus className="size-4" />
        )}
        {isCreating ? "Creando..." : "Crear tarea"}
      </Button>
    </SheetFooter>
  );
}
