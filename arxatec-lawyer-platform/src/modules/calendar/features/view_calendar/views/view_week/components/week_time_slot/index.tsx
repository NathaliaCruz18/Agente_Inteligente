import { useDroppable } from "@dnd-kit/core";
import { HEADER_HEIGHT_PX, SLOT_HEIGHT_PX } from "../../constants";

interface Props {
  slotId: string;
  index: number;
  children?: React.ReactNode;
}

export const WeekTimeSlot: React.FC<Props> = ({ slotId, index, children }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: slotId,
  });

  return (
    <div
      ref={setNodeRef}
      className={`absolute w-full h-[30px] ${
        isOver
          ? "bg-muted bg-opacity-50 border-2 border-muted-foreground border-dashed"
          : ""
      }`}
      style={{
        top: `${(index - 1) * SLOT_HEIGHT_PX + HEADER_HEIGHT_PX}px`,
        zIndex: 5,
      }}
    >
      {children}
    </div>
  );
};
