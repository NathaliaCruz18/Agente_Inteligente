import { Button } from "arxatec-ui";
import { ChevronDown, Paperclip, Upload } from "lucide-react";

export interface SectionHeaderProps {
  hasItems: boolean;
  listOpen: boolean;
  onToggleList: () => void;
  onAddClick: () => void;
  disabled?: boolean;
}

export function SectionHeader({
  hasItems,
  listOpen,
  onToggleList,
  onAddClick,
  disabled = false,
}: SectionHeaderProps) {
  if (hasItems) {
    return (
      <button
        type="button"
        className="flex items-center gap-2 py-0.5 px-2 cursor-pointer text-left disabled:opacity-50 w-full justify-between align-middle transition-colors rounded-md hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50"
        onClick={onToggleList}
        disabled={disabled}
        aria-expanded={listOpen}
        aria-label={
          listOpen ? "Colapsar lista de adjuntos" : "Expandir lista de adjuntos"
        }
      >
        <div className="flex items-center gap-2">
          <ChevronDown
            className={`size-4 shrink-0 transition-transform ${
              listOpen ? "" : "-rotate-90"
            }`}
          />
          <h3 className="text-sm font-medium">Adjuntar archivos</h3>
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="size-7"
          onClick={(e) => {
            e.stopPropagation();
            onAddClick();
          }}
          disabled={disabled}
        >
          <Upload className="size-4" />
        </Button>
      </button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      onClick={onAddClick}
      disabled={disabled}
      className="w-full justify-start gap-2"
    >
      <Paperclip className="size-4" />
      Adjuntar archivos
    </Button>
  );
}
