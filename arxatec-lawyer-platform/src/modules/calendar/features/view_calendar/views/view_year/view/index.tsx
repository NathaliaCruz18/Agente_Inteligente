import { MonthGrid } from "../components";
import { UpdateEventSheet } from "../../../components";
import { useState, useMemo } from "react";
import { generateYearData } from "../utils";

interface Props {
  date: Date;
}

export const ViewYear: React.FC<Props> = ({ date }) => {
  const [openUpdateSheet, setOpenUpdateSheet] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);

  const currentDate = date ? new Date(date) : new Date();
  const year = currentDate.getFullYear();

  const months = useMemo(() => generateYearData(year), [year]);

  return (
    <>
      <div className="bg-background flex min-h-0 w-full flex-1 flex-col overflow-y-auto">
        <div className="grid grid-cols-1 gap-x-8 gap-y-8 px-4 py-4 sm:grid-cols-2 sm:px-6 xl:grid-cols-3 xl:px-8 2xl:grid-cols-4 ">
          {months.map((month) => (
            <MonthGrid
              setOpenUpdateSheet={setOpenUpdateSheet}
              setSelectedEvent={setSelectedEvent}
              key={month.name}
              month={month}
            />
          ))}
        </div>
      </div>
      <UpdateEventSheet
        id={selectedEvent ?? undefined}
        open={openUpdateSheet}
        onOpenChange={setOpenUpdateSheet}
      />
    </>
  );
};
