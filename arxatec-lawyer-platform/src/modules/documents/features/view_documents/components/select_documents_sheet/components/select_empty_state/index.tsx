import { cn } from "@/utilities";
import { FolderPlus } from "lucide-react";
import type { FC } from "react";

interface Props {
  className?: string;
  title?: string;
  description?: string;
}

export const SelectEmptyState: FC<Props> = ({
  className,
  title = "Carpeta vacía",
  description = "No hay archivos ni carpetas aquí.",
}) => (
  <div
    className={cn(
      "flex h-full min-h-0 w-full bg-status-card-background-empty rounded-md transition-colors",
      className
    )}
  >
    <div className="w-full flex min-h-0 flex-1 items-center justify-center pointer-events-none">
      <div className="max-w-sm w-full mx-auto flex flex-col items-center justify-center px-4 py-8">
        <div className="size-14 rounded-md bg-status-card-background-icon-empty flex items-center justify-center">
          <FolderPlus className="size-7 text-muted-foreground" />
        </div>
        <h2 className="text-base font-normal text-primary text-center mt-4">
          {title}
        </h2>
        <p className="text-base text-muted-foreground text-center">
          {description}
        </p>
      </div>
    </div>
  </div>
);
