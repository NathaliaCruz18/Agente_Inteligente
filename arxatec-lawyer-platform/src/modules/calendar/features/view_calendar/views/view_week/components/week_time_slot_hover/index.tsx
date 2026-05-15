import { useState } from "react";
import { slotToTime } from "../../utils";
import { HEADER_HEIGHT_PX, SLOT_HEIGHT_PX } from "../../constants";
import { convertTo12Hour } from "@/utilities";

interface Props {
  slotId: string;
  onTimeSlotClick?: (startTime: string, endTime: string) => void;
}

export const WeekTimeSlotHover: React.FC<Props> = ({
  slotId,
  onTimeSlotClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const slotNumber = parseInt(slotId);
  const startTime = slotToTime(slotNumber);
  const endTime = slotToTime(slotNumber + 1);

  const handleClick = () => {
    if (onTimeSlotClick) {
      onTimeSlotClick(startTime, endTime);
    }
  };

  return (
    <div
      className={`absolute w-full h-[30px] cursor-pointer transition-all duration-200 ${
        isHovered
          ? "bg-primary/10 border-2 border-primary/30 border-dashed"
          : "hover:bg-muted/20"
      }`}
      style={{
        top: `${(slotNumber - 1) * SLOT_HEIGHT_PX + HEADER_HEIGHT_PX}px`,
        zIndex: 10,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {isHovered && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 bg-popover border rounded-md px-2 py-1 shadow-md z-20">
          <div className="text-xs font-medium text-popover-foreground">
            {convertTo12Hour(startTime)} - {convertTo12Hour(endTime)}
          </div>
          <div className="text-xs text-muted-foreground">
            Click para crear evento
          </div>
        </div>
      )}
    </div>
  );
};
