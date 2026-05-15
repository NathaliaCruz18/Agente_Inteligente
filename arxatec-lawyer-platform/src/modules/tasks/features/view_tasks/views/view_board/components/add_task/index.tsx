import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { createTask } from "../../../../services";
import { toast } from "sonner";
import { Button, Input } from "arxatec-ui";
import { Loader2, Plus } from "lucide-react";
import { useTasksParams } from "@/modules/tasks/hooks";

interface Props {
  columnId: string;
  isAddingTask: boolean;
  setIsAddingTask: (value: boolean) => void;
}

export const AddTask: React.FC<Props> = ({
  columnId,
  isAddingTask,
  setIsAddingTask,
}) => {
  const [newTaskContent, setNewTaskContent] = useState("");
  const queryClient = useQueryClient();
  const { workspaceId } = useTasksParams();
  const { mutate: createTaskMutate, isPending: createIsPending } = useMutation({
    mutationFn: (title: string) => createTask(workspaceId!, columnId, title),
  });

  const onSuccessCreate = () => {
    setNewTaskContent("");
    setIsAddingTask(false);
    toast.success("Tarea creada exitosamente.");
    queryClient.invalidateQueries({ queryKey: ["columns"] });
  };

  const onErrorCreate = () => toast.error("Error al crear la tarea.");

  const handleAddTask = () => {
    if (newTaskContent.trim()) {
      createTaskMutate(newTaskContent.trim(), {
        onSuccess: onSuccessCreate,
        onError: onErrorCreate,
      });
    }
  };

  return (
    <div className="mt-4 pb-4 px-3">
      {isAddingTask ? (
        <div className="space-y-2">
          <Input
            placeholder="Escribe el contenido de la tarea..."
            value={newTaskContent}
            onChange={(e) => setNewTaskContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddTask();
              if (e.key === "Escape") setIsAddingTask(false);
            }}
            autoFocus
            className="h-8 text-sm"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleAddTask}
              disabled={createIsPending}
            >
              {createIsPending && <Loader2 className="animate-spin mr-2" />}
              {createIsPending ? "Agregando..." : "Agregar"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsAddingTask(false);
                setNewTaskContent("");
              }}
            >
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => setIsAddingTask(true)}
        >
          <Plus className="w-4 h-4" />
          Agregar tarea
        </Button>
      )}
    </div>
  );
};
