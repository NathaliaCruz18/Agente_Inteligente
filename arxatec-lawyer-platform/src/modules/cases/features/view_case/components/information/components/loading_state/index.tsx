import { Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <>
      <div className="flex items-center gap-2 justify-between mb-8 mt-4">
        <Skeleton className="w-[200px] h-8" />
      </div>
      <Skeleton className="w-full h-[250px]" />
    </>
  );
};
