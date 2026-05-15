import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  ScrollArea,
} from "arxatec-ui";
import { SelectContactTable } from "../select_contact_table";
import type { Contact } from "@/types/contacts";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectContact: (
    contactId: string | null,
    contactData: Contact | null
  ) => void;
  defaultValue?: string | null;
}

export const SelectContactTableSheet = ({
  open,
  onOpenChange,
  onSelectContact,
  defaultValue,
}: Props) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full md:max-w-[70%]! gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Selecciona un contacto</SheetTitle>
          <SheetDescription className="max-w-lg sr-only">
            Selecciona el contacto con el que deseas asociar esta acción.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-1.8rem)] w-full">
          <SelectContactTable
            setOpenSheet={onOpenChange}
            onSelectContact={onSelectContact}
            defaultValue={defaultValue}
          />
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
