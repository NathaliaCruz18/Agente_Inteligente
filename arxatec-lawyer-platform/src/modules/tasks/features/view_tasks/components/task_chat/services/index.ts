import { axiosInstance } from "@/interceptors";
import { groupMessagesByDate } from "../utils";
import type { TaskMessage } from "../types";

export const getTaskChatHistory = async (
  workspaceId: string,
  taskId: string
) => {
  const { data } = await axiosInstance.get(
    `/${workspaceId}/kanban/tasks/${taskId}/chat`
  );

  if (!data.data) {
    throw new Error("No se pudo obtener el historial del chat.");
  }

  return groupMessagesByDate(data.data as TaskMessage[]);
};

export const sendTaskMessage = async (
  workspaceId: string,
  taskId: string,
  content: string,
  file_ids?: string[]
) => {
  const { data } = await axiosInstance.post(
    `/${workspaceId}/kanban/tasks/${taskId}/chat`,
    {
      content,
      file_ids,
    }
  );

  if (!data.data) {
    throw new Error("No se pudo enviar el mensaje.");
  }

  return data.data;
};

export const updateTaskMessage = async (
  workspaceId: string,
  messageId: string,
  content: string
) => {
  await axiosInstance.patch(
    `/${workspaceId}/kanban/tasks/messages/${messageId}`,
    { content }
  );
};

export const deleteTaskMessage = async (
  workspaceId: string,
  messageId: string
) => {
  await axiosInstance.delete(
    `/${workspaceId}/kanban/tasks/messages/${messageId}`
  );
};
