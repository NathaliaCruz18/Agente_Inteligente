import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "arxatec-ui";
import {
  ChevronDown,
  HardDrive,
  Loader2,
  Paperclip,
  Upload,
} from "lucide-react";

export interface SectionHeaderProps {
  hasItems: boolean;
  listOpen: boolean;
  onToggleList: () => void;
  onAddClick: () => void;
  /** Deshabilita el botón de añadir (subir archivo) */
  disabled?: boolean;
  /** Deshabilita el toggle de la lista (ej. cuando no es tarea principal) */
  toggleDisabled?: boolean;
  uploading?: boolean;

  onUploadMyFiles: () => void;
}

export function SectionHeader({
  hasItems,
  listOpen,
  onToggleList,
  onAddClick,
  disabled = false,
  toggleDisabled = false,
  uploading = false,
  onUploadMyFiles,
}: SectionHeaderProps) {
  if (hasItems) {
    return (
      <button
        type="button"
        className="flex items-center gap-2 py-0.5 px-2 cursor-pointer text-left disabled:opacity-50 w-full justify-between align-middle transition-colors rounded-md hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50"
        onClick={onToggleList}
        disabled={toggleDisabled}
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="size-7"
              disabled={disabled}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onAddClick}>
              <Upload className="size-4" />
              Subir de mi equipo
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onUploadMyFiles}>
              <HardDrive className="size-4" />
              Subir de mis archivos
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={disabled}
          className="w-full justify-start gap-2"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Paperclip className="size-4" />
          )}
          Adjuntar archivos
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={onAddClick}>
          <Upload className="size-4" />
          Subir de mi equipo
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onUploadMyFiles}>
          <HardDrive className="size-4" />
          Subir de mis archivos
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
