import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { useArchiveFile, useArchiveFolder } from "../../hooks";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  isFolder?: boolean;
}
export const MoveTrashDialog: React.FC<Props> = ({
  open,
  setOpen,
  id,
  isFolder = false,
}) => {
  const { archiveFileMutate } = useArchiveFile();
  const { archiveFolderMutate } = useArchiveFolder();

  const onSubmit = async () => {
    if (isFolder) {
      await archiveFolderMutate(id);
    } else {
      await archiveFileMutate(id);
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mover a la papelera</DialogTitle>
          <DialogDescription>
            Recuerda que todo archivo o carpeta movido a la papelera podrá ser
            restaurado más tarde desde la sección de papelera pero sera
            eliminado permanentemente después de 30 días.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" onClick={onSubmit}>
            Mover a la papelera
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
