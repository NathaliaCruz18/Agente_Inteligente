import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";

export const CreateIncomeSheetHeader = () => (
  <SheetHeader>
    <SheetTitle>Registrar ingreso</SheetTitle>
    <SheetDescription className="sr-only">
      Registra un ingreso para que se pueda asociar a un caso.
    </SheetDescription>
  </SheetHeader>
);
