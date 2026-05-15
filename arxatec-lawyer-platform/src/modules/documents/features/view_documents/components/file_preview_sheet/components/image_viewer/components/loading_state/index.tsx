import { Skeleton } from "arxatec-ui";
import { cn } from "@/utilities";

interface Props {
  className?: string;
}
export const LoadingState = ({ className }: Props) => {
  return <Skeleton className={cn("w-full h-full", className)} />;
};
