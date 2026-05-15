import { Button, ButtonGroup } from "arxatec-ui";
import { CornerDownLeft, Loader2, X } from "lucide-react";

export interface AddFormProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  disabled?: boolean;
  placeholder?: string;
}

export function AddForm({
  value,
  onChange,
  onSubmit,
  onCancel,
  disabled = false,
  placeholder = "Título de la subtarea...",
}: AddFormProps) {
  return (
    <div className="flex items-center gap-2 w-full">
      <input
        className="w-full rounded border bg-card px-2 py-1 text-sm outline-hidden h-8"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus
        disabled={disabled}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit();
          if (e.key === "Escape") onCancel();
        }}
      />
      <ButtonGroup>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="size-8"
          onClick={onSubmit}
          disabled={!value.trim() || disabled}
        >
          {disabled ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CornerDownLeft className="size-4" />
          )}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="size-8"
          onClick={onCancel}
          disabled={disabled}
        >
          <X className="size-4" />
        </Button>
      </ButtonGroup>
    </div>
  );
}
