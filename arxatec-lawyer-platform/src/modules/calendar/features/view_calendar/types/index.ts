import type { CalendarColor } from "@/types";
import type { createEventSchema } from "../schemas";
import type z from "zod";

export type CreateEventType = z.infer<typeof createEventSchema>;
export type UpdateEventType = z.infer<typeof createEventSchema>;

export interface CreateEventRequest {
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  location?: string;
  reminder_minutes?: unknown;
  case_id?: string;
  color: CalendarColor;
}
export interface UpdateEventRequest {
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  location?: string;
  reminder_minutes?: number;
  case_id?: string;
  color: CalendarColor;
}

export interface TimeSlotType {
  startTime: string;
  endTime: string;
}

export interface UpdateEventDurationRequest {
  start_date: string;
  end_date: string;
}
export const VIEW_TYPE = {
  DAY: "day",
  WEEK: "week",
  MONTH: "month",
  YEAR: "year",
  SCHEDULE: "schedule",
};

export const VIEW_TYPE_LABEL = {
  [VIEW_TYPE.DAY]: "Vista de día",
  [VIEW_TYPE.MONTH]: "Vista mensual",
  [VIEW_TYPE.WEEK]: "Vista semanal",
  [VIEW_TYPE.YEAR]: "Vista anual",
  [VIEW_TYPE.SCHEDULE]: "Vista de horario",
};

export type ViewType = (typeof VIEW_TYPE)[keyof typeof VIEW_TYPE];

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: string; // Format: "HH:MM" (e.g: "09:30")
  endTime: string; // Format: "HH:MM" (e.g: "10:45")
  bgColor: string;
  date: string;
}
