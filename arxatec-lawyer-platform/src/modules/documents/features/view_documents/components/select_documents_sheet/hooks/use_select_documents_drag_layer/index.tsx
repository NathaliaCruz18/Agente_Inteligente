import { useSelectionContainer } from "@air/react-drag-to-select";
import { useSelectDocumentsContext } from "../../context";

const selectionProps = {
  style: {
    zIndex: 50,
    border: "none",
    borderRadius: 4,
    backgroundColor: "var(--selector-rectangle)",
    opacity: 0.5,
  },
} as const;

export const useSelectDocumentsDragLayer = () => {
  const { selectableRef, handleDragSelection } = useSelectDocumentsContext();

  return useSelectionContainer({
    onSelectionChange: handleDragSelection,
    eventsElement: selectableRef.current,
    selectionProps,
  });
};
