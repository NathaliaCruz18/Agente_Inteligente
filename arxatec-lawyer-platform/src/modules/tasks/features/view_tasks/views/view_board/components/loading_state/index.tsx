import { Skeleton } from "arxatec-ui";

export const LoadingState = () => (
  <div className="p-4 grid grid-cols-[auto_auto_auto] gap-2 justify-start items-start">
    <Skeleton className="w-[280px] h-[500px]" />
    <Skeleton className="w-[280px] h-[700px] hidden lg:block" />
    <Skeleton className="w-[280px] h-[300px] sm:block hidden" />
  </div>
);
