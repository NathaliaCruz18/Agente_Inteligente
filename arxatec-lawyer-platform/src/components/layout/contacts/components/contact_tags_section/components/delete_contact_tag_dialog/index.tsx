import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import {
  contactTagsQueryKey,
  deleteContactTag,
  type ContactTagFromApi,
} from "@/modules/contacts/features/view_contacts/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import { ROUTES, RouteHelpers } from "@/routes/routes";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string | undefined;
  tag: ContactTagFromApi | null;
}

export const DeleteContactTagDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  workspaceId,
  tag,
}) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const deleteMutation = useMutation({
    mutationFn: () => {
      if (!workspaceId || !tag) throw new Error("Datos incompletos");
      return deleteContactTag(workspaceId, tag.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: contactTagsQueryKey(workspaceId),
      });
      queryClient.invalidateQueries({ queryKey: ["contacts"] });

      const byTag = matchPath(
        { path: ROUTES.Lawyer.ViewContactsByTag, end: true },
        pathname
      );
      const deletedId = tag?.id;
      if (deletedId && byTag?.params.tag_id === deletedId && workspaceId) {
        navigate(RouteHelpers.viewContacts(workspaceId));
      }
    },
  });

  const onSubmit = () => {
    if (!tag) return;
    void (async () => {
      try {
        await toast.promise(deleteMutation.mutateAsync(), {
          loading: "Eliminando etiqueta…",
          success: "Etiqueta eliminada",
          error: (e) =>
            e instanceof Error ? e.message : "No se pudo eliminar la etiqueta",
        });
        onOpenChange(false);
      } catch {
        /* toast */
      }
    })();
  };

  return (
    <Dialog open={open && !!tag} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Eliminar etiqueta</DialogTitle>
          <DialogDescription>
            ¿Seguro que quieres eliminar la etiqueta{" "}
            <span className="font-medium text-foreground">
              «{tag?.name ?? ""}»
            </span>
            ? Se quitará de los contactos que la tengan. Esta acción no se puede
            deshacer.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            size="sm"
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={onSubmit}
          >
            Eliminar etiqueta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
