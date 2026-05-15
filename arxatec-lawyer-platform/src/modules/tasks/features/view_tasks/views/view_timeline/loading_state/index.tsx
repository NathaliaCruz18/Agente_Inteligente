import { Skeleton } from "arxatec-ui";

export const LoadingState = () => (
  <div className="flex flex-col h-full w-full p-4 gap-2">
    <Skeleton className="w-full h-12 rounded-md" />
    <div className="flex gap-4 flex-1">
      <Skeleton className="w-64 h-full rounded-md" />
      <Skeleton className="flex-1 h-full rounded-md" />
    </div>
  </div>
);
