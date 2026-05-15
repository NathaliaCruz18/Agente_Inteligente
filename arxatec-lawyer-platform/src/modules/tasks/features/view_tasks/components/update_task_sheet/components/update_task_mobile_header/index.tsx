import { Button, SheetDescription, SheetHeader, SheetTitle } from "arxatec-ui";
import { X } from "lucide-react";
import { UPDATE_TASK_TABS, type UpdateTaskTab } from "../../types";

interface UpdateTaskMobileHeaderProps {
  activeTab: UpdateTaskTab;
  onClose: () => void;
  parentTitle?: string | null;
}

export function UpdateTaskMobileHeader({
  activeTab,
  onClose,
  parentTitle,
}: UpdateTaskMobileHeaderProps) {
  return (
    <SheetHeader className="flex flex-row items-center justify-between gap-2">
      <div className="flex flex-col gap-1">
        <SheetTitle>
          {activeTab === UPDATE_TASK_TABS.DETAILS ? (
            parentTitle ? (
              <div className="flex flex-col">
                <span className="text-xs font-normal text-muted-foreground uppercase tracking-wider">
                  Subtarea de
                </span>
                <span className="truncate max-w-[200px] block">
                  {parentTitle}
                </span>
              </div>
            ) : (
              "Detalles de la tarea"
            )
          ) : (
            "Actividad"
          )}
        </SheetTitle>
        <SheetDescription className="sr-only">
          {activeTab === UPDATE_TASK_TABS.DETAILS
            ? "Aquí podrás ver los detalles de la tarea seleccionada."
            : "Aquí podrás ver la actividad de la tarea seleccionada."}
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
