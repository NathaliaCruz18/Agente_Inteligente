import { Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <div className="space-y-1">
      <Skeleton className="w-full h-7" />
      <Skeleton className="w-full h-7" />
      <Skeleton className="w-full h-7" />
      <Skeleton className="w-full h-7" />
    </div>
  );
};
