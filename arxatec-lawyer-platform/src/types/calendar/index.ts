export const CALENDAR_COLORS = {
  GRAY: "gray",
  RED: "red",
  YELLOW: "yellow",
  ORANGE: "orange",
  PURPLE: "purple",
  BLUE: "blue",
  INDIGO: "indigo",
  SKY: "sky",
  GREEN: "green",
  LIME: "lime",
};

export const COLOR_OPTIONS = [
  {
    value: CALENDAR_COLORS.GRAY,
    label: "Gris",
    color: "bg-calendar-color-gray",
  },
  { value: CALENDAR_COLORS.RED, label: "Rojo", color: "bg-calendar-color-red" },
  {
    value: CALENDAR_COLORS.YELLOW,
    label: "Amarillo",
    color: "bg-calendar-color-yellow",
  },
  {
    value: CALENDAR_COLORS.ORANGE,
    label: "Naranja",
    color: "bg-calendar-color-orange",
  },
  {
    value: CALENDAR_COLORS.PURPLE,
    label: "Morado",
    color: "bg-calendar-color-purple",
  },
  {
    value: CALENDAR_COLORS.BLUE,
    label: "Azul",
    color: "bg-calendar-color-blue",
  },
  {
    value: CALENDAR_COLORS.INDIGO,
    label: "Indigo",
    color: "bg-calendar-color-indigo",
  },
  {
    value: CALENDAR_COLORS.SKY,
    label: "Celeste",
    color: "bg-calendar-color-sky",
  },
  {
    value: CALENDAR_COLORS.GREEN,
    label: "Verde",
    color: "bg-calendar-color-green",
  },
  {
    value: CALENDAR_COLORS.LIME,
    label: "Lima",
    color: "bg-calendar-color-lime",
  },
];

export type CalendarColor = keyof typeof CALENDAR_COLORS;

export interface Event {
  id: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string;
  location: string | null;
  reminder_minutes: number | null;
  status: string;
  case: null;
  client: null;
  color: CalendarColor;
}

export interface EventDetail {
  id: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string;
  location: string | null;
  reminder_minutes: number | null;
  status: string;
  case_id: string;
  color: CalendarColor;
}
