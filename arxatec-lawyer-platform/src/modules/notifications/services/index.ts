import { axiosInstance } from "@/interceptors";
import type { Notification, Response } from "@/types";

export const getNotifications = async (): Promise<Notification[]> => {
  const { data } = await axiosInstance.get<Response<Notification[]>>(
    "/notifications"
  );
  if (!data.data) throw new Error("No se pudieron obtener las notificaciones");
  return data.data;
};

export const deleteNotification = async (id: string) => {
  await axiosInstance.delete(`/notifications/${id}`);
};
