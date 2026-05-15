import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { useDeleteFile, useDeleteFolder } from "../../hooks";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  isFolder?: boolean;
}
export const DeleteDialog: React.FC<Props> = ({
  open,
  setOpen,
  id,
  isFolder = false,
}) => {
  const { deleteFileMutate } = useDeleteFile();
  const { deleteFolderMutate } = useDeleteFolder();

  const onSubmit = async () => {
    if (isFolder) {
      await deleteFolderMutate(id);
    } else {
      await deleteFileMutate(id);
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar definitivamente</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar este archivo o carpeta
            permanentemente? Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" variant="destructive" onClick={onSubmit}>
            Eliminar definitivamente
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
