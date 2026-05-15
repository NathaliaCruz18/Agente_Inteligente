import { CalendarColor } from '../../../../../types/calendar';

export interface CalendarEventWithDetails {
  id: string;
  title: string;
  description: string | null;
  start_date: Date;
  end_date: Date;
  location: string | null;
  reminder_minutes: number | null;
  case_id: string | null;
  user_id: string;
  color: CalendarColor;

  user_details: {
    user_id: string;
    user: {
      id: string;
      first_name: string;
      last_name: string;
    };
  };
}