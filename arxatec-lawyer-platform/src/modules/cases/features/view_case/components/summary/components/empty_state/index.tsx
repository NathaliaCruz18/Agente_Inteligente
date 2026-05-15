import { StatusMessage } from "arxatec-ui";
import { FileText } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No hay resumenes aún"
      description="Posiblemente se esté generando el primer resumen, espera unos segundos y vuelve a verificar."
      color="white"
      icon={FileText}
      classNameCard="w-full h-[calc(100vh-75px)] flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
