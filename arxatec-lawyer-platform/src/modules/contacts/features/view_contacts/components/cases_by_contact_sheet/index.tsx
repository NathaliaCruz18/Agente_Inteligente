import { TableCases } from "@/components/shared";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  ScrollArea,
} from "arxatec-ui";

interface Props {
  open: boolean;
  onClose: () => void;
  id: string;
}

export const CasesByContactSheet: React.FC<Props> = ({ open, onClose, id }) => {
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="md:max-w-[70%]! w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Casos que pertenecen a este contacto</SheetTitle>
          <SheetDescription className="sr-only">
            Aquí encontraras todos los casos que pertenecen a este contacto y
            que tu trabajaste con este.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-2.5rem)]">
          <TableCases
            contact_id={id}
            className="h-full min-h-[calc(100vh-2.5rem)] p-4"
          />
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
