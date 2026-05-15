import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";

export const UpdateExpenseSheetHeader = () => (
  <SheetHeader>
    <SheetTitle>Actualizar gasto</SheetTitle>
    <SheetDescription className="sr-only">
      Actualiza el gasto para que se pueda asociar a un caso.
    </SheetDescription>
  </SheetHeader>
);
