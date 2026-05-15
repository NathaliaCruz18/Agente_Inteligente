import { StatusMessage } from "arxatec-ui";
import { FileX } from "lucide-react";

export const ErrorState = () => {
  return (
    <>
      <div className="flex items-center gap-2 justify-between mb-8 mt-4">
        <h2 className="text-base font-normal text-primary">
          Ver detalle del caso
        </h2>
      </div>
      <StatusMessage
        title="Ocurrio un error"
        description="Ocurrió un error al cargar la información del caso, intenta nuevamente, si el problema persiste, contacta al soporte."
        color="rose"
        icon={FileX}
      />
    </>
  );
};
