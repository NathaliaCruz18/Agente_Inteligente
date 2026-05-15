import { FolderOpen } from "lucide-react";
import { cn } from "@/utilities";

interface Props {
  className?: string;
}

export const EmptyState: React.FC<Props> = ({ className }) => {
  return (
    <div
      className={cn(
        "flex h-[calc(100vh-146px)]! bg-status-card-background-empty w-full rounded-md transition-colors",
        className
      )}
    >
      <div className="w-full flex items-center justify-center">
        <div className="max-w-sm w-full mx-auto items-center justify-center flex-col flex">
          <div className="size-14 rounded-md bg-status-card-background-icon-empty flex items-center justify-center">
            <FolderOpen />
          </div>
          <h2 className="text-base font-normal text-primary text-center mt-4">
            Esta carpeta está vacía
          </h2>
          <p className="text-base text-muted-foreground text-center">
            No hay archivos ni carpetas en esta ubicación
          </p>
        </div>
      </div>
    </div>
  );
};
