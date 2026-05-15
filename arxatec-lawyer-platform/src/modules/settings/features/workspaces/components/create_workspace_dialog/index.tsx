import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  Input,
  Label,
  Logo,
} from "arxatec-ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { createWorkspace } from "../../services";
import { Check } from "lucide-react";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const CreateWorkspaceDialog: React.FC<Props> = ({ open, setOpen }) => {
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: (name: string) => createWorkspace(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    },
  });
  const [name, setName] = useState("");

  const onSubmit = () => {
    if (!name || name.trim() === "") return;
    toast.promise(mutateAsync(name), {
      loading: "Creando organización...",
      success: "Organización creada correctamente",
      error: "Error al crear la organización",
    });
    setOpen(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-4xl! p-0! ">
        <div className="relative isolate w-full p-4 rounded-md overflow-hidden">
          <DialogHeader className="relative z-20">
            <Logo className="w-28 h-auto text-primary " />
          </DialogHeader>
          <div className="flex flex-col h-[400px] justify-center items-center relative z-20">
            <div className="max-w-3xl w-full mx-auto">
              <div className="w-full max-w-xl ">
                <Label
                  htmlFor="workspace-name"
                  className="text-2xl font-normal mb-8"
                >
                  ¿Qué nombre le gustaría darle a su organización?
                </Label>
                <Input
                  type="text"
                  placeholder="Ej. Estudio Jurídico Acme"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <span className="text-sm text-muted-foreground mt-2 block">
                  Pruebe con el nombre de su empresa u organización.
                </span>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full bg-linear-to-t to-foreground/20 dark:to-foreground/10 from-transparent from-85% h-full z-10 pointer-events-none"></div>
        </div>
        <DialogFooter className="px-4 pb-4">
          <Button size="sm" onClick={onSubmit}>
            <Check className="size-4" />
            Crear organización
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
