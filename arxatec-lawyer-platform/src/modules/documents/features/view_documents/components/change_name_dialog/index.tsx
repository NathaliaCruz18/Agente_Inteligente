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
import { useState } from "react";
import { useChangeNameFile } from "../../hooks/use_change_name_file";
import { useChangeNameFolder } from "../../hooks/use_change_name_folder";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  name: string;
  isFolder?: boolean;
}
export const ChangeNameDialog: React.FC<Props> = ({
  open,
  setOpen,
  id,
  name: initialName,
  isFolder = false,
}) => {
  const [name, setName] = useState(initialName);
  const { changeNameFolderMutate } = useChangeNameFolder();
  const { changeNameFileMutate } = useChangeNameFile();

  const onSubmit = async () => {
    if (!name || name.trim() === "") return;
    if (isFolder) {
      await changeNameFolderMutate(id, name);
    } else {
      await changeNameFileMutate(id, name);
    }
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cambiar nombre</DialogTitle>
          <DialogDescription className="sr-only">
            Cambia el nombre del documento o carpeta seleccionado.
          </DialogDescription>
        </DialogHeader>
        <Input
          placeholder="Ej. Documentos privados"
          value={name}
          size="sm"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <DialogFooter className="mt-2">
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" onClick={onSubmit}>
            Cambiar de nombre
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
