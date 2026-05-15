import { Button, DialogFooter } from "arxatec-ui";
import { Loader2, Sparkles } from "lucide-react";

interface Props {
  onRegenerate: () => void;
  onApply: () => void;
  regenerateDisabled: boolean;
  applyDisabled: boolean;
  isRefining: boolean;
}

export const Footer = ({
  onRegenerate,
  onApply,
  regenerateDisabled,
  applyDisabled,
  isRefining,
}: Props) => (
  <DialogFooter className="flex w-full items-center justify-between">
    <Button
      size="sm"
      type="button"
      variant="ghost"
      onClick={onRegenerate}
      disabled={regenerateDisabled}
    >
      Regenerar
    </Button>
    <Button size="sm" type="button" onClick={onApply} disabled={applyDisabled}>
      {isRefining ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Sparkles className="size-4" />
      )}
      {isRefining ? "Aplicando…" : "Mejorar consulta"}
    </Button>
  </DialogFooter>
);
