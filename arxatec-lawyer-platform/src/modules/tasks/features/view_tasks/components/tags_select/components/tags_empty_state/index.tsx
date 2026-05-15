import { Search } from "lucide-react";

export const TagsEmptyState = () => {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-2 bg-accent rounded-md">
      <Search className="size-6" />
      <p className="text-sm text-center">No se encontraron etiquetas.</p>
    </div>
  );
};
