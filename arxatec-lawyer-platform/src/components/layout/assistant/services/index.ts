import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { AssistantConversation } from "../types";

export const getAssistantConversations = async (
  workspaceId: string
): Promise<AssistantConversation[]> => {
  const { data } = await axiosInstance.get<Response<AssistantConversation[]>>(
    `/${workspaceId}/assistant/conversations`
  );

  if (!data.data)
    throw new Error("No se pudieron obtener las conversaciones del asistente");

  return data.data;
};
