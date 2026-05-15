import { Button, SheetDescription, SheetHeader, SheetTitle } from "arxatec-ui";
import { X } from "lucide-react";
import {
  UPDATE_TASK_TABS,
  type UpdateTaskTab,
} from "../../../update_task_sheet/types";

interface CreateTaskMobileHeaderProps {
  activeTab: UpdateTaskTab;
  onClose: () => void;
}

export function CreateTaskMobileHeader({
  activeTab,
  onClose,
}: CreateTaskMobileHeaderProps) {
  return (
    <SheetHeader className="flex flex-row items-center justify-between gap-2 border-b">
      <div className="flex flex-col gap-1">
        <SheetTitle>
          {activeTab === UPDATE_TASK_TABS.DETAILS
            ? "Crear tarea"
            : "Actividad"}
        </SheetTitle>
        <SheetDescription className="sr-only">
          {activeTab === UPDATE_TASK_TABS.DETAILS
            ? "Completa los datos para crear una nueva tarea en el tablero."
            : "Aquí podrás ver la actividad de la tarea borrador."}
        </SheetDescription>
      </div>
      <Button
        type="button"
        variant="ghost"
        className="size-7 shrink-0"
        onClick={onClose}
        aria-label="Cerrar"
      >
        <X />
      </Button>
    </SheetHeader>
  );
}
