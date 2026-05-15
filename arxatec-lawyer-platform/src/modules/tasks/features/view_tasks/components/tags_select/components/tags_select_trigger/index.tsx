import * as React from "react";
import { Badge, Button } from "arxatec-ui";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/utilities";
import { TAG_COLOR_OPTIONS, type TaskTag } from "@/types";

export interface TagsSelectTriggerProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof Button>,
    "children" | "type"
  > {
  open: boolean;
  selectedTags: TaskTag[];
  placeholder: string;
}

export const TagsSelectTrigger = React.forwardRef<
  HTMLButtonElement,
  TagsSelectTriggerProps
>(({ open, disabled, selectedTags, placeholder, className, ...props }, ref) => {
  return (
    <Button
      ref={ref}
      {...props}
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={open}
      size="sm"
      disabled={disabled}
      className={cn(
        "h-8 py-1 bg-card w-full justify-between font-normal shadow-xs",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden flex-wrap">
        {selectedTags.length > 0 ? (
          <>
            {selectedTags.map((tag) => {
              const opt = TAG_COLOR_OPTIONS.find(
                (o) => o.value === tag.color
              );
              return (
                <Badge
                  key={tag.id}
                  className={cn(
                    "max-w-[120px] truncate text-[11px] border-none",
                    opt?.background,
                    opt?.foreground
                  )}
                >
                  {tag.name}
                </Badge>
              );
            })}
          </>
        ) : (
          <span className="text-muted-foreground truncate">{placeholder}</span>
        )}
      </div>
      <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
    </Button>
  );
});

TagsSelectTrigger.displayName = "TagsSelectTrigger";
