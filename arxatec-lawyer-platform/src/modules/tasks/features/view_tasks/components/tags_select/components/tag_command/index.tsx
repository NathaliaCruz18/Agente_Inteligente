import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { AlertCircle, Plus } from "lucide-react";
import { useCreateTag } from "../../hooks";
import { TagCommandItem } from "../tag_command_item";
import { TagsEmptyState } from "../tags_empty_state";
import { TASK_TAG_COLORS, type TaskTag } from "@/types";

export interface TagCommandProps {
  placeholder: string;
  search: string;
  setSearch: (value: string) => void;
  normalizedSearch: string;
  isLoading: boolean;
  isError: boolean;
  tags: TaskTag[];
  selectedIds: string[];
  workspaceId: string | undefined;
  spaceId: string | undefined;
  onToggleTag: (tagId: string) => void;
  onInvalidateTags: () => void;
  onTagRemoved: (tagId: string) => void;
}

export const TagCommand: React.FC<TagCommandProps> = ({
  placeholder,
  search,
  setSearch,
  normalizedSearch,
  isLoading,
  isError,
  tags,
  selectedIds,
  workspaceId,
  spaceId,
  onToggleTag,
  onInvalidateTags,
  onTagRemoved,
}) => {
  const canCreateTag =
    normalizedSearch.length >= 2 &&
    tags.every((tag) => tag.name.toLowerCase() !== normalizedSearch);

  const { createTag, isPending: isCreatingTag } = useCreateTag({
    workspaceId,
    spaceId,
    onSuccess: onInvalidateTags,
  });

  const handleCreateTag = async () => {
    if (!canCreateTag || !workspaceId || !spaceId) return;
    const ok = await createTag({
      name: search.trim(),
      color: TASK_TAG_COLORS.GRAY,
    });
    if (ok) setSearch("");
  };

  return (
    <Command className="w-full">
      <CommandInput
        placeholder={placeholder}
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        {canCreateTag ? (
          <CommandGroup heading="Crear">
            <CommandItem
              value={`create-${normalizedSearch}`}
              onSelect={() => void handleCreateTag()}
              disabled={isCreatingTag}
            >
              <Plus className="size-4" />
              Crear etiqueta "{search.trim()}"
            </CommandItem>
          </CommandGroup>
        ) : null}

        <CommandGroup className="p-0!">
          {isLoading ? (
            <CommandItem
              value="loading"
              className="bg-transparent data-[selected=true]:bg-transparent p-0!"
            >
              <div className="h-[300px] w-full p-2">
                <Skeleton className="w-full h-full" />
              </div>
            </CommandItem>
          ) : isError ? (
            <CommandItem
              value="error"
              className="bg-transparent data-[selected=true]:bg-transparent p-0!"
            >
              <div className="h-[300px] p-2">
                <StatusMessage
                  title="Error al cargar las etiquetas"
                  description="Error al cargar las etiquetas, intenta nuevamente, si el problema persiste, contacta al soporte."
                  color="rose"
                  size="sm"
                  classNameCard="w-full h-full flex-col flex items-center justify-center"
                  classNameIconCard="mx-auto mb-2"
                  classNameDescription="text-center w-full h-full"
                  classNameTitle="text-center w-full h-full"
                  icon={AlertCircle}
                />
              </div>
            </CommandItem>
          ) : tags.length > 0 ? (
            tags.map((tag) => {
              const selected = selectedIds.includes(tag.id);
              return (
                <TagCommandItem
                  key={tag.id}
                  tag={tag}
                  selected={selected}
                  workspaceId={workspaceId}
                  spaceId={spaceId}
                  onToggle={onToggleTag}
                  onInvalidateTags={onInvalidateTags}
                  onTagRemoved={onTagRemoved}
                />
              );
            })
          ) : (
            <CommandEmpty className="p-0! h-full">
              <div className="h-[300px] p-2">
                <TagsEmptyState />
              </div>
            </CommandEmpty>
          )}
        </CommandGroup>
      </CommandList>
    </Command>
  );
};
