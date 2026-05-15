import type { NOTIFICATION_TYPE } from "@/types";
import {
  CheckCircle2,
  InfoIcon,
  TriangleAlertIcon,
  XCircleIcon,
} from "lucide-react";

interface Props {
  type: NOTIFICATION_TYPE;
  className?: string;
}

const ICON_BY_TYPE: Record<NOTIFICATION_TYPE, React.ReactNode> = {
  info: <InfoIcon className="size-4" />,
  success: <CheckCircle2 className="size-4" />,
  error: <XCircleIcon className="size-4" />,
  alert: <TriangleAlertIcon className="size-4" />,
  file_processing: <InfoIcon className="size-4" />,
};

export const NotificationType: React.FC<Props> = ({ type, className }) => {
  return (
    <div
      className={`flex size-8 shrink-0 items-center justify-center rounded-md bg-muted/40 text-foreground ${
        className ?? ""
      }`}
    >
      {ICON_BY_TYPE[type]}
    </div>
  );
};
