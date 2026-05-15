import { useMemo } from "react";
import { Label, Popover, PopoverContent, PopoverTrigger } from "arxatec-ui";
import { cn } from "@/utilities";
import { useTasksParams } from "@/modules/tasks/hooks";
import { TagCommand, TagsSelectTrigger } from "./components";
import { useTagsSelectState, useTaskTagsList } from "./hooks";

interface TagsSelectProps {
  value?: string[];
  defaultValue?: string[];
  onChange?: (ids: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  label?: string;
  optional?: boolean;
}

export const TagsSelect: React.FC<TagsSelectProps> = ({
  value,
  defaultValue = [],
  onChange,
  placeholder = "Buscar o agregar etiquetas...",
  disabled = false,
  className,
  label,
  optional = false,
}) => {
  const { workspaceId, spaceId } = useTasksParams();

  const {
    open,
    setOpen,
    search,
    setSearch,
    selectedIds,
    setSelectedIds,
    normalizedSearch,
  } = useTagsSelectState({ value, defaultValue, onChange });

  const { tags, isLoading, isError, invalidateTaskTags } = useTaskTagsList({
    workspaceId,
    spaceId,
  });

  const selectedTags = useMemo(
    () => tags.filter((tag) => selectedIds.includes(tag.id)),
    [tags, selectedIds]
  );

  const handleToggleTag = (tagId: string) => {
    const exists = selectedIds.includes(tagId);
    const next = exists
      ? selectedIds.filter((id) => id !== tagId)
      : [...selectedIds, tagId];
    setSelectedIds(next);
  };

  return (
    <div className={cn("w-full flex flex-col gap-2", className)}>
      <Label className="flex items-center gap-2">
        {label}
        {optional && (
          <span className="text-xs text-muted-foreground">(Opcional)</span>
        )}
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <TagsSelectTrigger
            open={open}
            disabled={disabled || !workspaceId || !spaceId}
            selectedTags={selectedTags}
            placeholder={placeholder}
          />
        </PopoverTrigger>

        <PopoverContent
          className="w-[250px] sm:w-[340px]  flex p-0 overflow-hidden"
          align="start"
        >
          <TagCommand
            placeholder={placeholder}
            search={search}
            setSearch={setSearch}
            normalizedSearch={normalizedSearch}
            isLoading={isLoading}
            isError={isError}
            tags={tags}
            selectedIds={selectedIds}
            workspaceId={workspaceId}
            spaceId={spaceId}
            onToggleTag={handleToggleTag}
            onInvalidateTags={invalidateTaskTags}
            onTagRemoved={(tagId) =>
              setSelectedIds(selectedIds.filter((id) => id !== tagId))
            }
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};
