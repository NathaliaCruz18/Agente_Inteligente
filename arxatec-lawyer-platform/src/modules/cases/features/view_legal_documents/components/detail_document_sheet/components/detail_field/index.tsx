import type { LucideIcon } from "lucide-react";

export interface DetailFieldProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

export function DetailField({ icon: Icon, label, value }: DetailFieldProps) {
  return (
    <div>
      <span className="flex items-center gap-2">
        <Icon className="size-4" />
        <p className="text-sm font-semibold">{label}</p>
      </span>
      <p className="mt-2 rounded-md border bg-card p-2 text-sm text-muted-foreground wrap-break-word">
        {value}
      </p>
    </div>
  );
}
