import { Button, Tooltip, TooltipContent, TooltipTrigger } from "arxatec-ui";
import { Download } from "lucide-react";

interface Props {
  onDownload: () => void;
}

export const Toolbar: React.FC<Props> = ({ onDownload }) => {
  return (
    <div className="flex items-center justify-end p-4 bg-card border-b border-border shadow-sm">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={onDownload}
            variant="ghost"
            size="icon"
            aria-label="Descargar archivo"
          >
            <Download className="w-5 h-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Descargar archivo</TooltipContent>
      </Tooltip>
    </div>
  );
};
