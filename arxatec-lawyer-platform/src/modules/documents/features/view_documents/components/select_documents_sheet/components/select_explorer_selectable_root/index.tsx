import { cn } from "@/utilities";
import type { FC, ReactNode } from "react";
import { useSelectDocumentsDragLayer } from "../../hooks";
import { useSelectDocumentsContext } from "../../context";

interface Props {
  children: ReactNode;
  className?: string;
}

export const SelectExplorerSelectableRoot: FC<Props> = ({
  children,
  className,
}) => {
  const { selectableRef } = useSelectDocumentsContext();
  const { DragSelection } = useSelectDocumentsDragLayer();

  return (
    <div
      ref={selectableRef}
      className={cn(
        "relative flex min-h-0 flex-1 flex-col overflow-hidden",
        className
      )}
    >
      {children}
      <DragSelection />
    </div>
  );
};
