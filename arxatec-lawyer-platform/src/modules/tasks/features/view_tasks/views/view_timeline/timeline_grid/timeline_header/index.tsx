import { format, isSameMonth } from "date-fns";
import { es } from "date-fns/locale";
import { SIDEBAR_WIDTH, TITLE_COLUMN_WIDTH } from "../constants";

interface TimelineHeaderProps {
  months: Date[];
  monthWidth: number;
  today: Date;
}

export const TimelineHeader = ({
  months,
  monthWidth,
  today,
}: TimelineHeaderProps) => {
  return (
    <>
      {/* Sidebar Header */}
      <div
        data-sidebar
        className="sticky left-0 bg-background z-30 border-r border-b shrink-0 flex items-center h-10"
        style={{ width: SIDEBAR_WIDTH, minWidth: SIDEBAR_WIDTH }}
      >
        <div
          className="flex items-center px-4"
          style={{ width: TITLE_COLUMN_WIDTH, minWidth: TITLE_COLUMN_WIDTH }}
        >
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Nombre
          </span>
        </div>
        <div className="flex-1 flex items-center px-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">
            Fecha límite
          </span>
        </div>
      </div>

      {/* Months Header */}
      <div className="flex flex-col bg-accent border-b z-20 sticky top-0 h-10">
        <div className="flex h-10">
          {months.map((month) => {
            const isCurrentMonth = isSameMonth(month, today);
            return (
              <div
                key={month.toISOString()}
                className={`flex items-center justify-center border-r shrink-0 ${
                  isCurrentMonth ? "bg-primary/10" : ""
                }`}
                style={{ width: monthWidth }}
              >
                <span
                  className={`text-[13px] font-bold ${
                    isCurrentMonth ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {format(month, "MMM", { locale: es }).replace(".", "")}.
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};
