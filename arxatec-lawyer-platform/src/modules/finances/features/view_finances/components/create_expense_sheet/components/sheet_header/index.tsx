import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";

export const CreateExpenseSheetHeader = () => (
  <SheetHeader>
    <SheetTitle>Registrar gasto</SheetTitle>
    <SheetDescription className="sr-only">
      Registra un gasto para que se pueda asociar a un caso.
    </SheetDescription>
  </SheetHeader>
);
