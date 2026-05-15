import {
  Sheet,
  SheetTitle,
  SheetContent,
  SheetHeader,
  SheetDescription,
  ScrollArea,
} from "arxatec-ui";
import { SelectCaseTable } from "../select_case_table";
import type { Case } from "@/types";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSelectCase: (caseId: string | null, caseData: Case | null) => void;
  title?: string;
  description?: string;
  defaultValue?: string | null;
}

export const SelectCaseTableSheet: React.FC<Props> = ({
  open,
  setOpen,
  onSelectCase,
  title = "Selecciona un caso",
  description = "Esto son todos los casos disponibles.",
  defaultValue,
}) => {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full md:max-w-[70%]! gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription className="max-w-lg sr-only">
            {description}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-2.5rem)] w-full">
          <SelectCaseTable
            setOpenSheet={setOpen}
            onSelectCase={onSelectCase}
            defaultValue={defaultValue}
          />
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
