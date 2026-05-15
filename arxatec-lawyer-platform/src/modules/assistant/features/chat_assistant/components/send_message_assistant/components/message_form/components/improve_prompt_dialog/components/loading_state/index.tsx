import { Skeleton } from "arxatec-ui";

export const LoadingState = () => (
  <div className="flex flex-col gap-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="rounded-lg border p-3">
        <Skeleton className="h-4 w-[70%] rounded-md" />
        <div className="mt-3 space-y-2">
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-[92%] rounded-md" />
          <Skeleton className="h-4 w-[85%] rounded-md" />
        </div>
      </div>
    ))}
  </div>
);
