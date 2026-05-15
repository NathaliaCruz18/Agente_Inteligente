import { StatusMessage } from "arxatec-ui";
import { FileWarning } from "lucide-react";

interface Props {
  error?: string;
}

export const ErrorState = ({ error }: Props) => {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <StatusMessage
        title="Ocurrió un error al cargar los documentos"
        description={
          error ||
          "No pudimos conectar con la base de datos legal. Intenta nuevamente o contacta a soporte."
        }
        color="rose"
        icon={FileWarning}
        classNameCard="w-full h-full flex-col items-center justify-center"
        classNameIconCard="mx-auto"
        classNameDescription="text-center w-full max-w-sm"
        classNameTitle="text-center w-full"
      />
    </div>
  );
};
