import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Input,
  IconPicker,
  DialogFooter,
  Button,
  Icon,
  type IconName,
  DialogDescription,
} from "arxatec-ui";
import { useState } from "react";
import { createSpace } from "../../services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTasksParams } from "@/modules/tasks/hooks";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}
export const CreateSpaceDialog: React.FC<Props> = ({ open, setOpen }) => {
  const [icon, setIcon] = useState<IconName>("folder");
  const [name, setName] = useState("");
  const queryClient = useQueryClient();
  const { workspaceId } = useTasksParams();
  const { mutateAsync } = useMutation({
    mutationFn: (data: { name: string; icon: string }) =>
      createSpace(workspaceId!, data.name, data.icon),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });

  const onSubmit = () => {
    if (!name || name.trim() === "") return;
    if (!icon) return;

    toast.promise(mutateAsync({ name, icon }), {
      loading: "Creando espacio...",
      success: "Espacio creado correctamente",
      error: "Error al crear el espacio",
    });
    setOpen(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear espacio</DialogTitle>
          <DialogDescription className="sr-only">
            Crea un nuevo espacio para que se pueda asociar a una tarea.
          </DialogDescription>
        </DialogHeader>
        <div>
          <div>
            <div className="flex items-center gap-2 mt-2">
              <IconPicker categorized={false} onValueChange={setIcon}>
                <Button variant="outline" className="bg-card" size="sm">
                  <Icon name={icon} className="size-4" />
                </Button>
              </IconPicker>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                size="sm"
                placeholder="Ej. Espacio de trabajo"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" onClick={onSubmit}>
            Crear espacio
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
