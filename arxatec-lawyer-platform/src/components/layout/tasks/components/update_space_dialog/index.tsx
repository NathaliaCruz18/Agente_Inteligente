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
  AsyncBoundary,
  Skeleton,
  StatusMessage,
  DialogDescription,
} from "arxatec-ui";
import { useEffect, useState } from "react";
import { getSpace, updateSpace } from "../../services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FolderX } from "lucide-react";
import { useTasksParams } from "@/modules/tasks/hooks";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const LoadingState = () => <Skeleton className="w-full h-10" />;

const ErrorState = () => (
  <StatusMessage
    title="Error al obtener el espacio"
    description="Error al obtener el espacio, intenta nuevamente, si el problema persiste, contacta al soporte."
    color="rose"
    size="sm"
    icon={FolderX}
  />
);

export const UpdateSpaceDialog: React.FC<Props> = ({ open, setOpen }) => {
  const [icon, setIcon] = useState<IconName>("folder");
  const [name, setName] = useState("");
  const queryClient = useQueryClient();
  const { workspaceId, spaceId } = useTasksParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["space", spaceId],
    queryFn: () => getSpace(workspaceId!, spaceId!),
    enabled: !!workspaceId && !!spaceId && open,
  });
  const { mutateAsync } = useMutation({
    mutationFn: (data: { name: string; icon: string }) =>
      updateSpace(workspaceId!, spaceId!, data.name, data.icon),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });

  const onSubmit = () => {
    if (!name || name.trim() === "") return;
    if (!icon) return;

    toast.promise(mutateAsync({ name, icon }), {
      loading: "Actualizando espacio...",
      success: "Espacio actualizado correctamente",
      error: "Error al actualizar el espacio",
    });
    setOpen(false);
  };

  useEffect(() => {
    if (data) {
      setName(data.name);
      setIcon(data.icon as IconName);
    }
  }, [data]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Actualizar espacio</DialogTitle>
          <DialogDescription className="sr-only">
            Actualiza el nombre y el icono del espacio.
          </DialogDescription>
        </DialogHeader>
        <AsyncBoundary
          isLoading={isPending}
          isError={isError}
          data={data}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
        >
          {() => (
            <div className="flex items-center gap-2 mt-2">
              <IconPicker categorized={false} onValueChange={setIcon}>
                <Button variant="outline" size="sm">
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
          )}
        </AsyncBoundary>

        <DialogFooter>
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" onClick={onSubmit}>
            Actualizar espacio
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
