import { Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <div className="flex flex-col divide-y px-4 py-4">
      <Skeleton className="h-24 w-full rounded-none" />
      <Skeleton className="h-24 w-full rounded-none" />
      <Skeleton className="h-24 w-full rounded-none" />
    </div>
  );
};
