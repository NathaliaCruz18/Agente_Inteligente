import { axiosInstance } from "@/interceptors";
import { groupMessagesByDate } from "../utils";

export const sendMessage = async (id: string, message: string) => {
  await axiosInstance.post(`/cases/chat/${id}`, { content: message });
};

export const getHistoryMessages = async (id: string) => {
  const { data } = await axiosInstance.get(`/cases/chat/${id}`);
  if (!data.data) {
    throw new Error("No se pudo obtener los mensajes del caso");
  }
  return groupMessagesByDate(data.data);
};
