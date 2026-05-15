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
  createContactTag,
} from "@/modules/contacts/features/view_contacts/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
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
}

export const CreateContactTagDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  workspaceId,
}) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [color, setColor] = useState("");

  const createMutation = useMutation({
    mutationFn: () =>
      createContactTag(workspaceId!, {
        name: name.trim(),
        ...(color.trim() ? { color: color.trim() } : {}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: contactTagsQueryKey(workspaceId),
      });
    },
  });

  const resetForm = () => {
    setName("");
    setColor("");
  };

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      resetForm();
    }
  };

  const handleSubmit = () => {
    if (!workspaceId || !name.trim()) return;
    void (async () => {
      try {
        await toast.promise(createMutation.mutateAsync(), {
          loading: "Creando etiqueta…",
          success: "Etiqueta creada",
          error: (e) =>
            e instanceof Error ? e.message : "No se pudo crear la etiqueta",
        });
        resetForm();
        handleOpenChange(false);
      } catch {
        /* el toast ya muestra el error */
      }
    })();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva etiqueta</DialogTitle>
          <DialogDescription className="sr-only">
            Asigna un nombre y, si quieres, un color para identificarla en el
            directorio.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-1">
          <div className="grid gap-2">
            <Label htmlFor="contact-tag-name">Nombre</Label>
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
                id="contact-tag-name"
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
            disabled={!name.trim() || createMutation.isPending}
            onClick={handleSubmit}
          >
            Crear etiqueta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
