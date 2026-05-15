import { Button } from "arxatec-ui";
import { ChevronDown, GitBranchPlus, Plus } from "lucide-react";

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
          listOpen
            ? "Colapsar lista de subtareas"
            : "Expandir lista de subtareas"
        }
      >
        <div className="flex items-center gap-2">
          <ChevronDown
            className={`size-4 shrink-0 transition-transform ${
              listOpen ? "" : "-rotate-90"
            }`}
          />
          <p className="text-sm font-medium">Subtareas</p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="size-7"
          onClick={() => {
            onAddClick();
          }}
          disabled={disabled}
        >
          <Plus className="size-4" />
        </Button>
      </button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className="w-full justify-start"
      onClick={onAddClick}
      disabled={disabled}
    >
      <GitBranchPlus className="size-4" />
      Agregar subtareas
    </Button>
  );
}
