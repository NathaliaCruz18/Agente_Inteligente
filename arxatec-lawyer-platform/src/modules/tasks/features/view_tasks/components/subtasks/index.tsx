import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTaskDetailed } from "../../services";
import { useTasksParams } from "@/modules/tasks/hooks";
import type { Task as TaskDetail } from "@/types";
import type { CreateTaskType } from "../../types";
import { Collapsible } from "../collapsible";
import { AddForm, SectionHeader, SubtaskRow } from "./components";

interface Props {
  task: TaskDetail;
  subtasks?: TaskDetail[];
  disabled?: boolean;
}

export const Subtasks = ({ task, subtasks, disabled = false }: Props) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();
  const rootTask = task;

  const [addingRootChild, setAddingRootChild] = useState(false);
  const [listOpen, setListOpen] = useState(true);
  const [title, setTitle] = useState("");
  const [rootError, setRootError] = useState<string | null>(null);

  const createRootChild = useMutation({
    mutationFn: async (childTitle: string) => {
      const payload: CreateTaskType = {
        title: childTitle,
        column_id: rootTask.column.id,
        parent_id: rootTask.id,
        ...(rootTask.case_id ? { case_id: rootTask.case_id } : {}),
      };

      await createTaskDetailed(workspaceId!, payload);
    },
    onSuccess: async () => {
      setTitle("");
      setAddingRootChild(false);
      await queryClient.invalidateQueries({ queryKey: ["task"] });
    },
    onMutate: () => setRootError(null),
    onError: () => setRootError("No se pudo crear la subtarea"),
  });

  const savingRoot = createRootChild.isPending;
  const controlsDisabled = disabled || savingRoot;
  const rootChildren = subtasks ?? rootTask.subtasks ?? [];

  const submitRoot = () => {
    const next = title.trim();
    if (!next) return;
    if (next.length < 3) {
      setRootError("El título debe tener al menos 3 caracteres");
      return;
    }
    createRootChild.mutate(next);
  };

  const cancelAdd = () => {
    setTitle("");
    setAddingRootChild(false);
  };

  return (
    <div className="px-4">
      <div className="flex items-center justify-between">
        <SectionHeader
          hasItems={rootChildren.length !== 0}
          listOpen={listOpen}
          onToggleList={() => setListOpen((v) => !v)}
          onAddClick={() => {
            setListOpen(false);
            setAddingRootChild((v) => !v);
          }}
          disabled={controlsDisabled}
        />
      </div>

      {rootChildren.length === 0 ? (
        <>
          <Collapsible open={addingRootChild}>
            <AddForm
              value={title}
              onChange={setTitle}
              onSubmit={submitRoot}
              onCancel={cancelAdd}
              disabled={controlsDisabled}
            />
          </Collapsible>
          {rootError ? (
            <p className="text-xs text-destructive mt-1">{rootError}</p>
          ) : null}
        </>
      ) : null}

      <div className="pl-4">
        {rootChildren.length !== 0 && (
          <div className="relative mt-1 pl-4 border-l-2 border-border/70">
            <Collapsible open={listOpen}>
              <Collapsible open={addingRootChild}>
                <div className="flex items-center gap-2 mb-1">
                  <AddForm
                    value={title}
                    onChange={setTitle}
                    onSubmit={submitRoot}
                    onCancel={cancelAdd}
                    disabled={controlsDisabled}
                  />
                </div>
              </Collapsible>
              {rootError ? (
                <p className="text-xs text-destructive mb-1">{rootError}</p>
              ) : null}
              <div className="max-h-72 mt-1">
                <div className="border divide-y bg-card rounded-md">
                  {rootChildren.map((c: TaskDetail) => (
                    <SubtaskRow key={c.id} node={c} rootTask={rootTask} />
                  ))}
                </div>
              </div>
            </Collapsible>
          </div>
        )}
      </div>
    </div>
  );
};
