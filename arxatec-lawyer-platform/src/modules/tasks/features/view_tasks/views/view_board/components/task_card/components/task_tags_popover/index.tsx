import { Tag } from "lucide-react";
import { TAG_COLOR_OPTIONS, type TaskResume } from "@/types";
import {
  Badge,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "arxatec-ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cn } from "@/utilities";
import { useTasksParams } from "@/modules/tasks/hooks";
import { TagCommand } from "@/modules/tasks/features/view_tasks/components/tags_select/components";
import {
  useTagsSelectState,
  useTaskTagsList,
} from "@/modules/tasks/features/view_tasks/components/tags_select/hooks";
import { updateTaskDetailed } from "@/modules/tasks/features/view_tasks/services";

interface Props {
  task: TaskResume;
  columnId: string;
}

export const TaskTagsPopover = ({ task, columnId }: Props) => {
  const { workspaceId, spaceId } = useTasksParams();
  const queryClient = useQueryClient();

  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["columns"] });

  const { mutateAsync: mutateTaskTagsAsync } = useMutation({
    mutationFn: ({ id, tag_ids }: { id: string; tag_ids: string[] }) =>
      updateTaskDetailed(
        workspaceId!,
        { title: task.title, column_id: columnId, tag_ids },
        id
      ),
  });

  const {
    open: openTagsPopover,
    setOpen: setOpenTagsPopover,
    search: tagsSearch,
    setSearch: setTagsSearch,
    selectedIds: selectedTagIds,
    setSelectedIds: setSelectedTagIds,
    normalizedSearch: normalizedTagsSearch,
  } = useTagsSelectState({
    value: task.tags?.map((t) => t.id) ?? [],
    onChange: (tag_ids) => {
      toast.promise(
        mutateTaskTagsAsync({ id: task.id, tag_ids }, { onSuccess }),
        {
          success: "Etiquetas actualizadas.",
          error: "Error al actualizar las etiquetas.",
          loading: "Guardando etiquetas...",
        }
      );
    },
  });

  const { tags, isLoading, isError, invalidateTaskTags } = useTaskTagsList({
    workspaceId,
    spaceId,
    enabled: openTagsPopover,
  });

  return (
    <Popover open={openTagsPopover} onOpenChange={setOpenTagsPopover}>
      <PopoverTrigger asChild>
        <Button
          className={cn(
            (task.tags?.length ?? 0) > 0 ? "h-6 pl-1.5!" : "size-6 px-0!"
          )}
          variant="outline"
        >
          <Tag className="size-3" />
          {(task.tags?.length ?? 0) > 0 ? (
            <div className="flex items-center gap-1">
              {task.tags?.slice(0, 3).map((t) => {
                const opt = TAG_COLOR_OPTIONS.find(
                  (o) => o.value === t.color
                );
                return (
                  <Badge
                    key={t.id}
                    className={cn(
                      "text-xs border-none py-0 px-1 rounded-sm",
                      opt?.background,
                      opt?.foreground
                    )}
                  >
                    {t.name}
                  </Badge>
                );
              })}
              {(task.tags?.length ?? 0) > 3 ? (
                <div className="text-xs border-none py-0 px-1 rounded-sm flex items-center gap-1 text-muted-foreground">
                  +{(task.tags?.length ?? 0) - 3}
                </div>
              ) : null}
            </div>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[250px] sm:w-[340px] flex p-0 overflow-hidden max-w-[min(340px,calc(100vw-2rem))]"
        align="start"
      >
        <TagCommand
          placeholder="Buscar o agregar etiquetas..."
          search={tagsSearch}
          setSearch={setTagsSearch}
          normalizedSearch={normalizedTagsSearch}
          isLoading={isLoading}
          isError={isError}
          tags={tags}
          selectedIds={selectedTagIds}
          workspaceId={workspaceId}
          spaceId={spaceId}
          onToggleTag={(tagId) => {
            const exists = selectedTagIds.includes(tagId);
            const next = exists
              ? selectedTagIds.filter((id) => id !== tagId)
              : [...selectedTagIds, tagId];
            setSelectedTagIds(next);
          }}
          onInvalidateTags={invalidateTaskTags}
          onTagRemoved={(tagId) =>
            setSelectedTagIds(selectedTagIds.filter((id) => id !== tagId))
          }
        />
      </PopoverContent>
    </Popover>
  );
};
