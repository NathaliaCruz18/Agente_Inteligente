import { Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Skeleton className="h-full min-h-[12rem] w-full flex-1" />
    </div>
  );
};
