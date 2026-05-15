import { axiosInstance } from "@/interceptors";
import type { Response, Event } from "@/types";

export const getCaseEvents = async (workspace_id: string, id: string) => {
  const { data } = await axiosInstance.get<Response<Event[]>>(
    `/${workspace_id}/calendar/events/cases/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener los eventos del caso");
  }
  return data.data;
};
