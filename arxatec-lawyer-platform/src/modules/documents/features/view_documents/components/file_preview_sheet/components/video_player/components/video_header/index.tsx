import React from "react";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "arxatec-ui";
import { Download } from "lucide-react";

interface Props {
  onDownload: () => void;
  disabled?: boolean;
}

export const VideoHeader: React.FC<Props> = ({
  onDownload,
  disabled = false,
}) => {
  return (
    <div className="flex items-center justify-end p-4 bg-card border-b border-border">
      <Tooltip>
        <TooltipTrigger>
          <Button
            onClick={onDownload}
            variant="ghost"
            size="icon"
            aria-label="Descargar video"
            disabled={disabled}
          >
            <Download className="w-5 h-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Descargar video</TooltipContent>
      </Tooltip>
    </div>
  );
};
