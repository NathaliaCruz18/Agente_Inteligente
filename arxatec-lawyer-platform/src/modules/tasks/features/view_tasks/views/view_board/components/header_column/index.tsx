import { useState } from "react";
import type { Column } from "@/types";
import { Edit3Icon, Ellipsis, Plus, Trash2 } from "lucide-react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
} from "arxatec-ui";
import { DeleteColumnDialog } from "../../../../components";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateColumn } from "../../../../services";
import { useTasksParams } from "@/modules/tasks/hooks";
import type {
  DraggableAttributes,
  DraggableSyntheticListeners,
} from "@dnd-kit/core";

interface Props {
  column: Column;
  onAddTask: () => void;
  sortableColumnHandle?: {
    attributes: DraggableAttributes;
    listeners: DraggableSyntheticListeners;
  };
}

export const HeaderColumn: React.FC<Props> = ({
  column,
  onAddTask,
  sortableColumnHandle,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(column.title);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { workspaceId } = useTasksParams();
  const { mutateAsync } = useMutation({
    mutationFn: (title: string) => updateColumn(workspaceId!, column.id, title),
  });

  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["columns"] });

  const handleUpdateTitle = () => {
    if (editedTitle.trim() && editedTitle !== column.title) {
      toast.promise(mutateAsync(editedTitle.trim(), { onSuccess }), {
        success: "Título de columna actualizado.",
        error: "Error al actualizar el título de la columna.",
        loading: "Actualizando título...",
      });
    }
    setIsEditingTitle(false);
  };

  return (
    <div className="flex items-center gap-2 justify-between px-2 py-1">
      {isEditingTitle ? (
        <Input
          value={editedTitle}
          onChange={(e) => setEditedTitle(e.target.value)}
          onBlur={handleUpdateTitle}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleUpdateTitle();
            if (e.key === "Escape") setIsEditingTitle(false);
          }}
          className="h-7 text-xs! font-semibold uppercase"
          autoFocus
        />
      ) : (
        <div
          className="flex min-w-0 flex-1 cursor-grab touch-none items-center gap-2 active:cursor-grabbing"
          {...sortableColumnHandle?.attributes}
          {...sortableColumnHandle?.listeners}
        >
          <h3
            className="flex-1 cursor-pointer truncate text-xs font-semibold uppercase flex items-center gap-2"
            onClick={() => setIsEditingTitle(true)}
          >
            {column.title}
            <span className="text-xs font-normal text-muted-foreground">
              {column.tasks.length}
            </span>
          </h3>
        </div>
      )}
      <div className="flex items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="size-6">
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setIsEditingTitle(true)}>
              <Edit3Icon />
              Renombrar
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 />
              Eliminar columna
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" className="size-6" onClick={onAddTask}>
          <Plus />
        </Button>
      </div>

      <DeleteColumnDialog
        columnTitle={column.title}
        columnId={column.id}
        open={isDeleteDialogOpen}
        setOpen={setIsDeleteDialogOpen}
      />
    </div>
  );
};
