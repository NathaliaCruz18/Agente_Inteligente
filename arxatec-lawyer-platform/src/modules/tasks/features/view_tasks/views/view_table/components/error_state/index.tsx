import { StatusMessage } from "arxatec-ui";
import { Grid2x2X } from "lucide-react";

export const ErrorState = () => (
  <div className="px-4">
    <StatusMessage
      icon={Grid2x2X}
      title="Opps, sucedió un error al intentar conseguir tus tareas"
      description="Inténtalo de nuevo en unos instantes. Si el problema persiste, contacta con soporte."
      classNameCard="w-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  </div>
);
