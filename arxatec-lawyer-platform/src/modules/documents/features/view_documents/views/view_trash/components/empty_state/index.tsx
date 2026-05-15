import { Trash2 } from "lucide-react";
import { cn } from "@/utilities";

export const EmptyState = () => {
  return (
    <div
      className={cn(
        "flex h-[calc(100vh-95px)]! bg-status-card-background-empty w-full rounded-md transition-colors cursor-pointer"
      )}
    >
      <div className="w-full flex items-center justify-center pointer-events-none">
        <div className="max-w-sm w-full mx-auto items-center justify-center flex-col flex">
          <div
            className={cn(
              "size-14 rounded-md bg-status-card-background-icon-empty flex items-center justify-center transition"
            )}
          >
            <Trash2 />
          </div>
          <h2 className="text-base font-normal text-primary text-center mt-4">
            La papelera está vacía
          </h2>
          <p className="text-base text-muted-foreground text-center">
            Los elementos enviados a la papelera se eliminarán definitivamente
            después de 30 días
          </p>
        </div>
      </div>
    </div>
  );
};
