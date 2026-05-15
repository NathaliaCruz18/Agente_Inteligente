import type { FC } from "react";
import { Badge, Button, ScrollArea, Separator } from "arxatec-ui";
import { FileText, Scale, X } from "lucide-react";
import type { SourceCategory } from "./types";
import type { AssistantMessageReference } from "@/types/assistant";

export { EXAMPLE_SOURCE_CATEGORIES } from "./constants";
export type { SourceCategory, SourceDocumentItem } from "./types";

const categoryIcon = (variant: SourceCategory["variant"]) => {
  const className = "size-4 text-muted-foreground";
  if (variant === "jurisprudencia") {
    return <Scale className={className} aria-hidden />;
  }
  return <FileText className={className} aria-hidden />;
};

interface SourcesPanelProps {
  categories: SourceCategory[];
  onClose: () => void;
  messageReferences?: AssistantMessageReference[];
}

export const SourcesPanel: FC<SourcesPanelProps> = ({
  categories,
  onClose,
  messageReferences = [],
}) => {
  return (
    <div className="flex h-full min-h-0 flex-col border-l border-border bg-background">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold tracking-tight">Fuentes</h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground"
          onClick={onClose}
          aria-label="Cerrar panel de fuentes"
        >
          <X className="size-4" />
        </Button>
      </header>
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-0 px-2 py-3">
          {categories.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              Las fuentes de la última respuesta aparecerán aquí cuando el
              asistente consulte documentos legales.
            </p>
          ) : null}
          {messageReferences.length > 0 ? (
            <div className="px-2">
              <p className="text-sm font-medium leading-snug">Fuentes:</p>
            </div>
          ) : null}
          {categories.map((category, index) => (
            <section key={category.id} className="px-2">
              {index > 0 ? <Separator className="my-4" /> : null}
              <div className="flex items-start justify-between gap-3 pb-3">
                <div className="flex min-w-0 flex-1 items-start gap-2">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted/80">
                    {categoryIcon(category.variant)}
                  </div>
                  <p className="text-sm font-medium leading-snug">
                    {category.title}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className="h-6 min-w-6 shrink-0 rounded-full px-2 tabular-nums"
                >
                  {category.count}
                </Badge>
              </div>
              <ul className="space-y-3 pb-1 pl-0">
                {category.items.map((item) => (
                  <li key={item.id} className="list-none">
                    <p className="text-xs text-muted-foreground">
                      {item.kindLabel}
                    </p>
                    <p className="text-sm leading-snug text-foreground">
                      {item.title}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
