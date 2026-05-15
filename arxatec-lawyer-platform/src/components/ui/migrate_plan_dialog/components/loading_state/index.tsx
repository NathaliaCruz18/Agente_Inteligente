import { DialogHeader, Separator, Skeleton } from "arxatec-ui";

export const LoadingState = () => {
  return (
    <>
      <DialogHeader className="gap-1 px-4!">
        <Skeleton className="h-3 w-full max-w-[280px]" />
        <Skeleton className="h-6 w-full max-w-[240px]" />
      </DialogHeader>

      <Separator />

      <div className="px-4!">
        <div className="rounded-md border bg-card overflow-hidden">
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
            </div>
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-px w-full" />
            <div className="space-y-2 pt-1">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
