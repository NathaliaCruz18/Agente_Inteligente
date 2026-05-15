import type { ReactNode } from "react";
import { cn } from "@/utilities";

interface ContextOptionsProps {
  children?: ReactNode;
  className?: string;
}

export const ContextOptions = ({
  children,
  className,
}: ContextOptionsProps) => {
  return (
    <div className={cn("w-full h-full", className)}>
      {children || <div className="w-full h-full" />}
    </div>
  );
};
