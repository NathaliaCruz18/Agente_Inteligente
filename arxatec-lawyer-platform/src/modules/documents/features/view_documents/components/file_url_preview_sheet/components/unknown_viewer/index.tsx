import { FileX } from "lucide-react";

interface Props {
  fileName: string;
}

export const UnknownUrlViewer: React.FC<Props> = ({ fileName }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-4 mx-auto max-w-md text-center">
      <div className="p-4 rounded-md bg-status-card-background-icon-empty text-foreground">
        <FileX className="size-6" />
      </div>
      <div className="mt-6">
        <h2 className="text-base font-normal text-primary text-center">
          Vista previa no disponible para este tipo de archivo
        </h2>
        <p className="text-sm text-secondary-foreground mt-2">
          No se puede previsualizar "{fileName}". Descarga el archivo para
          verlo en tu dispositivo.
        </p>
      </div>
    </div>
  );
};
