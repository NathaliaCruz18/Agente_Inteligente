import { Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <div className="px-4 py-4 h-full w-full">
      <Skeleton className="h-56 w-full rounded-md" />
    </div>
  );
};
