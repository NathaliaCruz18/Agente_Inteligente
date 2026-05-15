export interface Day {
  date: string;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export interface Month {
  name: string;
  days: Day[];
}

export function generateYearData(year: number): Month[] {
  const months: Month[] = [];
  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  const today = new Date();
  const yearStr = today.getFullYear();
  const monthStr = String(today.getMonth() + 1).padStart(2, "0");
  const dayStr = String(today.getDate()).padStart(2, "0");
  const todayStr = `${yearStr}-${monthStr}-${dayStr}`;

  for (let monthIdx = 0; monthIdx < 12; monthIdx++) {
    const days: Day[] = [];
    const firstDayOfMonth = new Date(year, monthIdx, 1);
    const lastDayOfMonth = new Date(year, monthIdx + 1, 0);

    // Monday start: Mon=0, ..., Sun=6
    // JS getDay(): Sun=0, Mon=1, ..., Sat=6
    const startDayOfWeek = firstDayOfMonth.getDay();
    const mondayBasedStartDay = (startDayOfWeek + 6) % 7;

    // Days from previous month
    for (let i = 0; i < mondayBasedStartDay; i++) {
      const d = new Date(year, monthIdx, 0 - (mondayBasedStartDay - 1 - i));
      const yearStr = d.getFullYear();
      const monthStr = String(d.getMonth() + 1).padStart(2, "0");
      const dayStr = String(d.getDate()).padStart(2, "0");
      days.push({
        date: `${yearStr}-${monthStr}-${dayStr}`,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    // Current month days
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      const d = new Date(year, monthIdx, i);
      const yearStr = d.getFullYear();
      const monthStr = String(d.getMonth() + 1).padStart(2, "0");
      const dayStr = String(d.getDate()).padStart(2, "0");
      const dateStr = `${yearStr}-${monthStr}-${dayStr}`;
      days.push({
        date: dateStr,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
      });
    }

    // Next month days to fill 42 (6 rows * 7)
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, monthIdx + 1, i);
      const yearStr = d.getFullYear();
      const monthStr = String(d.getMonth() + 1).padStart(2, "0");
      const dayStr = String(d.getDate()).padStart(2, "0");
      days.push({
        date: `${yearStr}-${monthStr}-${dayStr}`,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    months.push({
      name: monthNames[monthIdx],
      days,
    });
  }
  return months;
}
