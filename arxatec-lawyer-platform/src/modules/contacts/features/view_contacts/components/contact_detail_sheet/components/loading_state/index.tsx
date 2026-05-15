import { Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <div>
      <Skeleton className="size-20 rounded-md" />
      <Skeleton className="w-[70%] h-6 mt-2" />
      <Skeleton className="w-[50%] h-4 mt-1" />
    </div>
  );
};
