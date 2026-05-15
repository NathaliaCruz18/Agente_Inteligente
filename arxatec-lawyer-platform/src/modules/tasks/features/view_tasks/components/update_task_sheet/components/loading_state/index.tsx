import { Skeleton } from "arxatec-ui";

export const LoadingState = () => (
  <div className="px-4 py-4 grid grid-cols-1 md:grid-cols-2 items-start gap-4">
    <Skeleton className="h-56 w-full" />
    <Skeleton className="h-96 w-full" />
  </div>
);
