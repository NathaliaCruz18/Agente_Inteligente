import { useState } from "react";
import { Button, Card, Input } from "arxatec-ui";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createColumn } from "../../../../services";
import { useTasksParams } from "@/modules/tasks/hooks";

export const AddColumn = () => {
  const { workspaceId, spaceId } = useTasksParams();
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: (title: string) => createColumn(workspaceId!, spaceId!, title),
  });

  const onSuccessCreateColumn = () => {
    setTitle("");
    setIsAdding(false);
    toast.success("Columna creada exitosamente.");
    queryClient.invalidateQueries({ queryKey: ["columns"] });
  };

  const onErrorCreateColumn = () => toast.error("Error al crear la columna.");

  const handleAdd = () => {
    if (title.trim()) {
      mutate(title, {
        onSuccess: onSuccessCreateColumn,
        onError: onErrorCreateColumn,
      });
    }
  };

  if (isAdding) {
    return (
      <div className="min-w-[320px] h-fit">
        <Card className="p-4">
          <Input
            placeholder="Nombre de la columna..."
            value={title}
            size="sm"
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
              if (e.key === "Escape") {
                setIsAdding(false);
                setTitle("");
              }
            }}
            autoFocus
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAdd} disabled={isPending}>
              {isPending && <Loader2 className="animate-spin mr-2" />}
              {isPending ? "Agregando..." : "Agregar"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsAdding(false);
                setTitle("");
              }}
            >
              Cancelar
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => setIsAdding(true)}>
        <Plus className="size-4" />
        Agregar columna
      </Button>
    </div>
  );
};
