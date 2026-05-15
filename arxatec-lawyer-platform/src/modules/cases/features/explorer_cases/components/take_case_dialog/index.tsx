import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
} from "arxatec-ui";
import { useMutation } from "@tanstack/react-query";
import { takeCase } from "../../services";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { useWorkspace } from "@/hooks/use_workspace";

interface Props {
  id: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  titleCase: string;
}
export const TakeCaseDialog: React.FC<Props> = ({
  id,
  open,
  setOpen,
  titleCase,
}) => {
  const navigate = useNavigate();
  const { workspaceId } = useWorkspace();
  const { mutateAsync: takeCaseMutation, isPending } = useMutation({
    mutationFn: () => takeCase(workspaceId!, id),
    onSuccess: (data) => {
      setOpen(false);
      navigate(RouteHelpers.viewCase(workspaceId!, data.id));
    },
  });

  const onSubmit = async () => {
    toast.promise(takeCaseMutation(), {
      loading: "Tomando caso...",
      success: "Caso tomado correctamente",
      error: "Error al tomar caso",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tomar caso</DialogTitle>
          <DialogDescription>
            Se te asignará como el abogado encargado del caso y podrás contactar
            al cliente de "{titleCase}" para obtener más información.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
            size="sm"
          >
            Cancelar
          </Button>
          <Button
            size="sm"
            type="submit"
            onClick={onSubmit}
            disabled={isPending}
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {isPending ? "Tomando caso..." : "Tomar caso"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
