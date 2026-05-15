import { AlertCircle } from "lucide-react";

export const ErrorState = () => (
  <div className="flex flex-col items-center justify-center p-8 text-muted-foreground w-full h-75">
    <AlertCircle className="size-10 mb-4 text-destructive" />
    <p>Ocurrió un error al cargar el timeline.</p>
  </div>
);
