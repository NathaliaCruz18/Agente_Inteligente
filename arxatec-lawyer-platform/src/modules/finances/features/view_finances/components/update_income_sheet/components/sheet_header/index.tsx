import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";

export const UpdateIncomeSheetHeader = () => (
  <SheetHeader>
    <SheetTitle>Actualizar ingreso</SheetTitle>
    <SheetDescription className="sr-only">
      Actualiza el ingreso para que se pueda asociar a un caso.
    </SheetDescription>
  </SheetHeader>
);
