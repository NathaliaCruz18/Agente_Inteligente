import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "arxatec-ui";
import { Copy, Replace } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileName: string;
  onReplace: () => void;
  onKeepBoth: () => void;
  onCancel: () => void;
}

export const FileConflictDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  fileName,
  onReplace,
  onKeepBoth,
  onCancel,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Conflicto de archivo
          </DialogTitle>
          <DialogDescription className="text-muted-foreground pt-2">
            Ya existe{" "}
            <span className="font-bold text-foreground">{fileName}</span> en
            esta ubicación. ¿Deseas reemplazar el archivo existente por una
            versión nueva o prefieres conservar ambos archivos?
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 py-4">
          <Button
            variant="outline"
            className="flex items-center justify-start gap-3 h-auto py-3 px-4 border-2 hover:border-primary/50 hover:bg-primary/5 transition-all group"
            onClick={onReplace}
          >
            <div className="p-2 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Replace className="size-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-medium">Reemplazar</p>
              <p className="text-xs text-muted-foreground">
                Crea una nueva versión del archivo existente
              </p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="flex items-center justify-start gap-3 h-auto py-3 px-4 border-2 hover:border-primary/50 hover:bg-primary/5 transition-all group"
            onClick={onKeepBoth}
          >
            <div className="p-2 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Copy className="size-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-medium">Conservar ambos archivos</p>
              <p className="text-xs text-muted-foreground">
                El nuevo archivo se renombrará automáticamente
              </p>
            </div>
          </Button>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onCancel}>
            Cancelar subida
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
