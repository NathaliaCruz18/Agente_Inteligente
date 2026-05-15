export const CALENDAR_COLORS = {
  GRAY: 'gray',
  RED: 'red',
  YELLOW: 'yellow',
  ORANGE: 'orange',
  PURPLE: 'purple',
  BLUE: 'blue',
  INDIGO: 'indigo',
  SKY: 'sky',
  GREEN: 'green',
  LIME: 'lime',
};

export type CalendarColor =
  (typeof CALENDAR_COLORS)[keyof typeof CALENDAR_COLORS];

export interface Event {
  id: string;
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  location?: string;
  reminder_minutes?: number;
  color: CalendarColor;
}

export interface EventResume {
  id: string;
  title: string;
  description?: string | null;
  start_date: string;
  end_date: string;
  location?: string | null;
  reminder_minutes?: number | null;
  color: CalendarColor;
  case?: { id: string; title: string } | null;
  lawyer?: { id: string; name: string } | null;
  client?: { id: string; name: string } | null;
}

export type CreateCalendarEvent = {
  title: string;
  description: string | null;
  start_date: Date;
  end_date: Date;
  location: string | null;
  reminder_minutes: number | null;
  workspace_id: string;
  created_by_user_id: string;
  case_id: string | null;
  color: CalendarColor;
};

export interface UpdateData {
  title?: string;
  description?: string | null;
  location?: string | null;
  reminder_minutes?: number | null;
  color?: CalendarColor;
  start_date?: Date;
  end_date?: Date;
  case?: { connect: { id: string } } | { disconnect: true };
}
