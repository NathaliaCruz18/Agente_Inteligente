import { Skeleton } from "arxatec-ui";

export const LoadingState = () => (
  <div className="px-4 space-y-0">
    <Skeleton className="w-full h-10 rounded-none" />
    {Array.from({ length: 10 }).map((_, i) => (
      <Skeleton key={i} className="w-full h-9 rounded-none" />
    ))}
  </div>
);
