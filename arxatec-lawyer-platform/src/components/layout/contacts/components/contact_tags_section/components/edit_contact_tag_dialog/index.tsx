import {
  Button,
  ColorPickerPanel,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
} from "arxatec-ui";
import {
  contactTagsQueryKey,
  updateContactTag,
  type ContactTagFromApi,
} from "@/modules/contacts/features/view_contacts/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/utilities";
import {
  CONTACT_TAG_COLOR_PICKER_FALLBACK,
  CONTACT_TAG_COLOR_SWATCHES,
  normalizeContactTagHex,
} from "../../utilities/contact_tag_color";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string | undefined;
  tag: ContactTagFromApi | null;
}

export const EditContactTagDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  workspaceId,
  tag,
}) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [color, setColor] = useState("");

  useEffect(() => {
    if (open && tag) {
      setName(tag.name);
      setColor(tag.color ?? "");
    }
  }, [open, tag]);

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!workspaceId || !tag) throw new Error("Datos incompletos");
      const payload: { name?: string; color?: string | null } = {};
      const trimmedName = name.trim();
      if (trimmedName !== tag.name) {
        payload.name = trimmedName;
      }
      const nextColor = color.trim() ? color.trim() : null;
      const prevColor = tag.color ?? null;
      if (nextColor !== prevColor) {
        payload.color = nextColor;
      }
      if (Object.keys(payload).length === 0) {
        throw new Error("Sin cambios para guardar");
      }
      return updateContactTag(workspaceId, tag.id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: contactTagsQueryKey(workspaceId),
      });
    },
  });

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
  };

  const handleSubmit = () => {
    if (!workspaceId || !tag || !name.trim()) return;
    void (async () => {
      try {
        await toast.promise(updateMutation.mutateAsync(), {
          loading: "Guardando…",
          success: "Etiqueta actualizada",
          error: (e) =>
            e instanceof Error
              ? e.message
              : "No se pudo actualizar la etiqueta",
        });
        handleOpenChange(false);
      } catch {
        /* toast */
      }
    })();
  };

  const trimmedName = name.trim();
  const nextColor = color.trim() ? color.trim() : null;
  const prevColor = tag?.color ?? null;
  const hasChanges =
    tag && (trimmedName !== tag.name || nextColor !== prevColor);

  return (
    <Dialog open={open && !!tag} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar etiqueta</DialogTitle>
          <DialogDescription className="sr-only">
            Cambia el nombre o el color. Los contactos con esta etiqueta se
            actualizarán en el directorio.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-1">
          <div className="grid gap-2">
            <Label htmlFor="contact-tag-edit-name">Nombre</Label>
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label={
                      normalizeContactTagHex(color)
                        ? `Cambiar color (actual ${normalizeContactTagHex(
                            color
                          )})`
                        : "Seleccionar color"
                    }
                    className={cn(
                      "size-8 shrink-0 rounded-md border border-border transition-shadow hover:shadow-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
                      !normalizeContactTagHex(color) &&
                        "border-dashed bg-muted/40"
                    )}
                    style={
                      normalizeContactTagHex(color)
                        ? { backgroundColor: normalizeContactTagHex(color)! }
                        : undefined
                    }
                  />
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-64 overflow-hidden p-0"
                >
                  <ColorPickerPanel
                    pickerValue={
                      normalizeContactTagHex(color) ??
                      CONTACT_TAG_COLOR_PICKER_FALLBACK
                    }
                    normalizedValue={normalizeContactTagHex(color)}
                    swatches={[...CONTACT_TAG_COLOR_SWATCHES]}
                    onColorChange={(value: string) => {
                      const next = normalizeContactTagHex(value);
                      if (next) setColor(next);
                    }}
                  />
                  {normalizeContactTagHex(color) ? (
                    <>
                      <Separator />
                      <div className="p-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="w-full justify-center text-muted-foreground"
                          onClick={() => setColor("")}
                        >
                          Quitar color
                        </Button>
                      </div>
                    </>
                  ) : null}
                </PopoverContent>
              </Popover>
              <Input
                id="contact-tag-edit-name"
                size="sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Cliente VIP"
                autoComplete="off"
                className="flex-1"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!trimmedName || !hasChanges || updateMutation.isPending}
            onClick={handleSubmit}
          >
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
