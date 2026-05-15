import { useEffect, useState } from "react";
import {
  Button,
  CommandItem,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { Check, Ellipsis, Trash2 } from "lucide-react";
import { cn } from "@/utilities";
import { TAG_COLOR_OPTIONS, type TaskTag } from "@/types";
import { useDeleteTag, useUpdateTag } from "../../hooks";

interface TagCommandItemProps {
  tag: TaskTag;
  selected: boolean;
  workspaceId: string | undefined;
  spaceId: string | undefined;
  onToggle: (tagId: string) => void;
  onInvalidateTags: () => void;
  onTagRemoved: (tagId: string) => void;
}

export const TagCommandItem: React.FC<TagCommandItemProps> = ({
  tag,
  selected,
  workspaceId,
  spaceId,
  onToggle,
  onInvalidateTags,
  onTagRemoved,
}) => {
  const { saveTagName, changeColor } = useUpdateTag({
    workspaceId,
    spaceId,
    onSuccess: onInvalidateTags,
  });

  const { deleteTag } = useDeleteTag({
    workspaceId,
    spaceId,
    onSuccess: onInvalidateTags,
  });

  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [editName, setEditName] = useState(tag.name);

  useEffect(() => {
    if (editorOpen) setEditName(tag.name);
  }, [editorOpen, tag.name]);

  const commitName = async () => {
    const trimmed = editName.trim();
    if (!trimmed) {
      setEditName(tag.name);
      return;
    }
    await saveTagName(tag, trimmed);
  };

  const openDeleteDialog = () => {
    setEditorOpen(false);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    setDeletePending(true);
    try {
      await deleteTag(tag, { onRemoved: onTagRemoved });
      setDeleteDialogOpen(false);
    } finally {
      setDeletePending(false);
    }
  };

  const colorOpt = TAG_COLOR_OPTIONS.find((o) => o.value === tag.color);

  return (
    <CommandItem
      value={`${tag.id} ${tag.name}`}
      className="justify-between py-0.5"
      onSelect={() => onToggle(tag.id)}
    >
      <div
        className={cn(
          "min-w-0 flex items-center gap-2 px-2 py-0.5 text-xs rounded-md",
          colorOpt?.background,
          selected ? "text-primary" : colorOpt?.foreground
        )}
      >
        <span className="truncate">{tag.name}</span>
      </div>

      <div className="flex items-center gap-1">
        {selected ? <Check className="size-4 text-primary shrink-0" /> : null}

        <Popover modal={false} open={editorOpen} onOpenChange={setEditorOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="size-6 inline-flex items-center justify-center rounded-sm hover:bg-accent"
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <Ellipsis className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={6}
            className="max-w-[200px] w-full p-0! gap-0! flex flex-col"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="px-2 pt-2">
              <Input
                autoFocus
                size="sm"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={() => void commitName()}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    (e.target as HTMLInputElement).blur();
                  }
                }}
              />
            </div>

            <div className="flex-wrap flex gap-1 p-2">
              {TAG_COLOR_OPTIONS.map(({ value: color, label, background }) => (
                <button
                  key={color}
                  type="button"
                  title={label}
                  className={cn(
                    "size-5 shrink-0 rounded-md border border-border/60 shadow-sm transition-transform hover:scale-105",
                    background,
                    color === tag.color && "ring-1 ring-primary"
                  )}
                  onClick={() => void changeColor(tag, color)}
                />
              ))}
            </div>

            <Separator />
            <div className="p-2">
              <Button
                variant="ghost"
                size="sm"
                className="justify-start w-full"
                onClick={openDeleteDialog}
              >
                <Trash2 className="size-4 shrink-0" />
                Eliminar
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar etiqueta</DialogTitle>
            <DialogDescription>
              ¿Seguro que deseas eliminar la etiqueta "{tag.name}"? Esta acción
              no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={deletePending}
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={deletePending}
              onClick={() => void confirmDelete()}
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CommandItem>
  );
};
