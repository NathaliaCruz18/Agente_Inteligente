import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "arxatec-ui";
import { useCreateFolder } from "../../hooks";
import { useState } from "react";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { VIEW } from "../../types";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}
export const CreateFolderDialog: React.FC<Props> = ({ open, setOpen }) => {
  const { folderId, module } = useDocumentsParams();
  const [name, setName] = useState("");
  const { createFolderMutate } = useCreateFolder();

  const onSubmit = async () => {
    if (!name || name.trim() === "") return;
    await createFolderMutate(name, module || VIEW.UNIT, folderId!);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear carpeta</DialogTitle>
          <DialogDescription>
            Estas carpetas te ayudarán a organizar tus documentos de manera
            eficiente.
          </DialogDescription>
        </DialogHeader>
        <Input
          placeholder="Ej. Documentos privados"
          value={name}
          onChange={(e) => setName(e.target.value)}
          size="sm"
        />
        <DialogFooter className="mt-2">
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" onClick={onSubmit}>
            Crear carpeta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
