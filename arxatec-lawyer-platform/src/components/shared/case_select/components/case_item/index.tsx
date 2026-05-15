import {
  CaseCategoryLabel,
  CaseStatusLabel,
  CaseUrgencyLabel,
  type Case,
} from "@/types";
import { format } from "date-fns";
import { CalendarDays, HashIcon, Tag } from "lucide-react";

export const CaseItem: React.FC<{ item: Case }> = ({ item }) => {
  return (
    <div className="flex flex-col justify-start items-start w-full py-1">
      <p className="text-sm">{item.title}</p>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="flex items-center gap-1">
          <HashIcon className="size-3" />
          <p className="text-xs text-muted-foreground">{item.id.slice(0, 8)}</p>
        </span>
        <span className="flex items-center gap-1">
          <Tag className="size-3" />
          <p className="text-xs text-muted-foreground">
            {CaseCategoryLabel[item.category]}, {CaseUrgencyLabel[item.urgency]}
            , {CaseStatusLabel[item.status]}
          </p>
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3" />
            <p className="text-xs text-muted-foreground">
              {format(item.created_at, "dd/MM/yyyy")}
            </p>
          </span>
        </div>
      </div>
    </div>
  );
};
