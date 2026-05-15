import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import {
  WORKSPACE_ROLES,
  WorkspaceRolesLabel,
  type WorkspaceRole,
} from "@/types";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInviteMember } from "../../hooks";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const InviteMemberDialog: React.FC<Props> = ({ open, setOpen }) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceRole>(WORKSPACE_ROLES.MEMBER);
  const { inviteMemberAsync, isPending, isSuccess } = useInviteMember(
    email,
    role
  );

  const handleSubmit = async () => {
    if (!email.trim()) {
      toast.error("Correo electrónico requerido", {
        description: "Por favor, ingresa un correo electrónico válido.",
      });
      return;
    }
    const toastId = toast.loading("Enviando invitación...");
    try {
      await inviteMemberAsync();
      toast.success("Invitación enviada correctamente", { id: toastId });
    } catch {
      toast.dismiss(toastId);
    }
  };

  const handleClose = () => {
    if (!isPending) {
      setEmail("");
      setRole(WORKSPACE_ROLES.MEMBER);
      setOpen(false);
    }
  };

  useEffect(() => {
    if (isSuccess) {
      setEmail("");
      setRole(WORKSPACE_ROLES.MEMBER);
      setOpen(false);
    }
  }, [isSuccess]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invitar miembro</DialogTitle>
          <DialogDescription className="sr-only">
            Invita un nuevo miembro a tu espacio.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div>
            <Label htmlFor="email" className="mb-2">
              Correo electrónico
            </Label>
            <Input
              id="email"
              placeholder="Ej. correo@ejemplo.com"
              size="sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isPending}
            />
          </div>
          <div>
            <Label htmlFor="role" className="mb-2">
              Rol
            </Label>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as WorkspaceRole)}
              disabled={isPending}
            >
              <SelectTrigger className="w-full" size="sm">
                <SelectValue placeholder="Selecciona un rol" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(WorkspaceRolesLabel).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            size="sm"
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Enviando..." : "Invitar miembro"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
