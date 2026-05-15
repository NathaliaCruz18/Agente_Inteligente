import { Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <div className="p-4 h-full w-full">
      <Skeleton className="w-full h-full" />
    </div>
  );
};
