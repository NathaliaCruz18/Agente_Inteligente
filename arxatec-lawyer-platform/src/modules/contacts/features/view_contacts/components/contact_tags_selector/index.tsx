import { Button, Popover, PopoverContent, PopoverTrigger } from "arxatec-ui";
import {
  contactTagsQueryKey,
  getContactTags,
} from "@/modules/contacts/features/view_contacts/services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { useClientsParams } from "@/modules/contacts/hooks";
import type { ContactTag } from "@/types";
import { CreateContactTagDialog } from "@/components/layout/contacts/components/contact_tags_section/components/create_contact_tag_dialog";
import { normalizeContactTagHex } from "@/components/layout/contacts/components/contact_tags_section/utilities/contact_tag_color";
import { cn } from "@/utilities";
import { axiosInstance } from "@/interceptors";

interface Props {
  contactId: string;
  defaultTags: ContactTag[];
}

export const ContactTagsSelector: React.FC<Props> = ({
  contactId,
  defaultTags,
}) => {
  const { workspaceId } = useClientsParams();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    defaultTags.map((t) => t.id)
  );

  useEffect(() => {
    setSelectedIds(defaultTags.map((t) => t.id));
  }, [defaultTags]);

  const tagsQuery = useQuery({
    queryKey: contactTagsQueryKey(workspaceId),
    queryFn: () => getContactTags(workspaceId!),
    enabled: !!workspaceId,
  });

  const assignMutation = useMutation({
    mutationFn: (tagIds: string[]) =>
      axiosInstance.put(`/${workspaceId!}/contacts/${contactId}`, {
        tag_ids: tagIds,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["contact", workspaceId, contactId],
      });
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
    onError: (e: Error) => {
      toast.error("No se pudo actualizar las etiquetas", {
        description: e.message,
      });
    },
  });

  const handleToggle = (tagId: string) => {
    const next = selectedIds.includes(tagId)
      ? selectedIds.filter((id) => id !== tagId)
      : [...selectedIds, tagId];
    setSelectedIds(next);
    assignMutation.mutate(next);
  };

  const tags = tagsQuery.data ?? [];
  const selectedTags = tags.filter((t) => selectedIds.includes(t.id));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {selectedTags.map((tag) => {
        const hex = normalizeContactTagHex(tag.color ?? "");
        return (
          <span
            key={tag.id}
            className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm"
            style={
              hex
                ? {
                    backgroundColor: `${hex}22`,
                    color: hex,
                  }
                : {
                    backgroundColor: "var(--muted)",
                    color: "var(--muted-foreground)",
                  }
            }
          >
            {tag.name}
          </span>
        );
      })}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className=" gap-1 px-3 py-1.5"
          >
            <Plus className="size-4" />
            Crear etiqueta
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-52 p-1">
          {tags.length === 0 && !tagsQuery.isPending ? (
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => {
                setOpen(false);
                setCreateOpen(true);
              }}
            >
              <Plus className="size-3.5" />
              Crear etiqueta
            </button>
          ) : (
            <>
              <div className="max-h-52 overflow-y-auto">
                {tags.map((tag) => {
                  const hex = normalizeContactTagHex(tag.color ?? "");
                  const isSelected = selectedIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      className={cn(
                        "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted",
                        isSelected && "bg-muted/60"
                      )}
                      onClick={() => handleToggle(tag.id)}
                    >
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={
                          hex
                            ? { backgroundColor: hex }
                            : {
                                backgroundColor: "var(--muted-foreground)",
                              }
                        }
                      />
                      <span className="flex-1 truncate text-left">
                        {tag.name}
                      </span>
                      {isSelected && (
                        <Check className="size-3 shrink-0 text-muted-foreground" />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 border-t pt-1">
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => {
                    setOpen(false);
                    setCreateOpen(true);
                  }}
                >
                  <Plus className="size-3.5" />
                  Crear etiqueta
                </button>
              </div>
            </>
          )}
        </PopoverContent>
      </Popover>

      <CreateContactTagDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        workspaceId={workspaceId}
      />
    </div>
  );
};
