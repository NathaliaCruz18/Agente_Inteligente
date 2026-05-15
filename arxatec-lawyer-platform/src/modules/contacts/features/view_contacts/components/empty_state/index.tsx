import { StatusMessage } from "arxatec-ui";
import { UserSearch } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No se encontraron contactos"
      description="Si quieres crear un contacto, puedes hacerlo en el botón que se encuentra en la parte superior derecha, o también puedes tomar un caso en explorar casos."
      color="white"
      icon={UserSearch}
      classNameCard="w-full h-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  );
};
