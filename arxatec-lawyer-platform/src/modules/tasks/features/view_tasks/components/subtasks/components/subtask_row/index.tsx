import { Button } from "arxatec-ui";
import { Loader2, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTask } from "../../../../services";
import { useTasksParams } from "@/modules/tasks/hooks";
import type { Task as TaskDetail } from "@/types";
import { toast } from "sonner";
import { useState } from "react";
import { UpdateTaskSheet } from "../../..";
import { invalidateTaskRelatedQueries } from "../../../../utils";

interface Props {
  node: TaskDetail;
  rootTask: TaskDetail;
}

export function SubtaskRow({ node, rootTask }: Props) {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();
  const [openDetail, setOpenDetail] = useState(false);

  const remove = useMutation({
    mutationFn: async () => deleteTask(workspaceId!, node.id),
    onSuccess: () => {
      invalidateTaskRelatedQueries(queryClient, {
        invalidateDetailTaskIds: [rootTask.id],
        removeDetailTaskIds: [node.id],
      });
    },
  });

  const handleRemove = () => {
    toast.promise(remove.mutateAsync(), {
      loading: "Eliminando subtarea...",
      success: "Subtarea eliminada correctamente.",
      error: "Error al eliminar la subtarea.",
    });
  };

  return (
    <>
      <div className="relative">
        <div className="flex items-center justify-between h-8 pl-2 pr-1">
          <>
            <button
              type="button"
              onClick={() => setOpenDetail(true)}
              className="flex min-w-0 flex-1 items-center text-left text-sm truncate cursor-pointer hover:opacity-80"
            >
              {node.title}
            </button>
            <Button
              type="button"
              size="sm"
              className="size-7"
              variant="ghost"
              onClick={handleRemove}
            >
              {remove.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
            </Button>
          </>
        </div>
      </div>
      <UpdateTaskSheet
        open={openDetail}
        setOpen={setOpenDetail}
        taskId={node.id}
      />
    </>
  );
}
