import { StatusMessage } from "arxatec-ui";
import { FolderX } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Ocurrió un error"
      description="Ocurrió un error al obtener los documentos adjuntados, podrías intentar nuevamente."
      color="rose"
      classNameCard="w-full h-[calc(100vh-73px)] flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
      icon={FolderX}
    />
  );
};
