import { Download, FileX } from "lucide-react";
import { type DocumentFile } from "@/types";
import { Button, Skeleton, StatusMessage } from "arxatec-ui";
import { getFileURL } from "../../../../services";
import { handleDownload } from "../../../../utilities";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { useDocumentsParams } from "@/modules/documents/hooks";

interface Props {
  id: string;
  data: DocumentFile;
}

export const UnknowViewer: React.FC<Props> = ({ id, data }) => {
  const { workspaceId } = useDocumentsParams();
  const { isPending, isError, refetch } = useQuery({
    queryKey: ["file-preview", id],
    queryFn: async () => getFileURL(workspaceId!, id),
    enabled: !!id,
  });
  const handleDownloadFile = async () => {
    try {
      const { data: url } = await refetch();
      if (!url) return;
      handleDownload(url);
    } catch (error) {
      console.error(error);
      toast.error("Error al descargar la imagen");
    }
  };
  if (isPending)
    return (
      <div className="p-6 w-full h-full">
        <Skeleton className="w-full h-full rounded-md" />
      </div>
    );
  if (isError)
    return (
      <div className="p-6">
        <StatusMessage
          title="Sucedio un error al obtener el usuario"
          description="Vuelve a intentarlo dentro de unos minutos, si el error persiste, contacta con soporte."
          icon={FileX}
        />
      </div>
    );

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
          No se puede previsualizar el archivo "{data.name}". Por favor,
          descargue el archivo para verlo en su dispositivo.
        </p>
      </div>
      <Button className="mt-6" size="sm" onClick={handleDownloadFile}>
        <Download className="size-4" />
        <p>Descargar archivo</p>
      </Button>
    </div>
  );
};
