import { Skeleton } from "arxatec-ui";

/** Misma idea visual que `view_files` loading: bloque skeleton a altura completa del contenedor. */
export const SelectLoadingState = () => (
  <Skeleton className="h-full min-h-[200px] w-full rounded-md" />
);
