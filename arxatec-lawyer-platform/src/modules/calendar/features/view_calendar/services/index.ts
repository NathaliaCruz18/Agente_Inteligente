import { axiosInstance } from "@/interceptors";
import type {
  CreateEventRequest,
  UpdateEventDurationRequest,
  UpdateEventRequest,
} from "../types";
import type { Event, EventDetail, Response } from "@/types";

export const createEvent = async (
  workspace_id: string,
  createEventRequest: CreateEventRequest
) => {
  await axiosInstance.post(
    `/${workspace_id}/calendar/events`,
    createEventRequest
  );
};

export const updateEvent = async (
  workspace_id: string,
  id: string,
  updateEventRequest: UpdateEventRequest
) => {
  await axiosInstance.put(
    `/${workspace_id}/calendar/events/${id}`,
    updateEventRequest
  );
};

export const getEvents = async (
  workspace_id: string,
  start: Date,
  end: Date,
  limit?: number
): Promise<Event[]> => {
  const queryParams = new URLSearchParams();
  queryParams.append("start", start.toISOString());
  queryParams.append("end", end.toISOString());
  const { data } = await axiosInstance.get<Response<Event[]>>(
    `/${workspace_id}/calendar/events?${queryParams.toString()}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener los eventos");
  }
  if (limit) {
    data.data = data.data.slice(0, limit);
  }
  return data.data;
};

export const deleteEvent = async (workspace_id: string, id: string) => {
  await axiosInstance.delete(`/${workspace_id}/calendar/events/${id}`);
};

export const getEventById = async (
  workspace_id: string,
  id: string
): Promise<EventDetail> => {
  const { data } = await axiosInstance.get<Response<EventDetail>>(
    `/${workspace_id}/calendar/events/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el evento");
  }
  return data.data;
};

export const updateEventDuration = async (
  workspace_id: string,
  id: string,
  updateEventDurationRequest: UpdateEventDurationRequest
) => {
  await axiosInstance.patch(
    `/${workspace_id}/calendar/events/update-hour/${id}`,
    updateEventDurationRequest
  );
};
