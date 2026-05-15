import { StatusMessage } from "arxatec-ui";
import { BookDashed } from "lucide-react";

export const EmptyState = () => {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <StatusMessage
        title="No se encontraron documentos legales"
        description="Intenta buscar con otros términos o ajusta los filtros. Recuerda que los documentos se sincronizan desde el asistente."
        color="white"
        icon={BookDashed}
        classNameCard="w-full h-full flex-col items-center justify-center"
        classNameIconCard="mx-auto"
        classNameDescription="text-center w-full max-w-sm"
        classNameTitle="text-center w-full"
      />
    </div>
  );
};
