import { StatusMessage } from "arxatec-ui";
import { FolderX } from "lucide-react";

export const ErrorState = () => (
  <StatusMessage
    title="Error al cargar los documentos"
    description="Hubo un problema al cargar los documentos. Por favor, intenta nuevamente, si el problema persiste, contacta al soporte."
    icon={FolderX}
    classNameCard="w-full h-[calc(100vh-140px)] flex-col items-center justify-center"
    classNameIconCard="mx-auto"
    classNameDescription="text-center w-full"
    classNameTitle="text-center w-full"
  />
);
