import { axiosInstance } from "@/interceptors";
import type { MessageResponse, Response } from "@/types";
import { API_URL } from "@/config";
import { LOCAL_STORAGE_KEYS } from "@/constants/local_storage";
import type {
  ConversationSearchResultItem,
  GetConversationResponse,
  ImprovePromptResponse,
  RefineWithAnswersResponse,
} from "../types";
import {
  processStreamResponse,
  type SearchLegalDocumentsStreamPayload,
} from "@/utilities";

export const getAssistantConversations = async (
  workspaceId: string,
): Promise<GetConversationResponse[]> => {
  const { data } = await axiosInstance.get<Response<GetConversationResponse[]>>(
    `/${workspaceId}/assistant/conversations`,
  );
  if (!data.data) {
    throw new Error("No se pudieron obtener las conversaciones");
  }
  return data.data;
};

export const createConversation = async (
  workspaceId: string,
  title?: string,
): Promise<{ id: string }> => {
  const { data } = await axiosInstance.post<Response<{ id: string }>>(
    `/${workspaceId}/assistant/conversations`,
    { title },
  );
  if (!data.data) {
    throw new Error("No se pudo crear la conversación");
  }
  return data.data;
};

export const ensureAssistantConversationFolder = async (
  workspaceId: string,
  conversationId: string,
): Promise<{ folder_id: string }> => {
  const { data } = await axiosInstance.post<Response<{ folder_id: string }>>(
    `/${workspaceId}/assistant/conversations/${conversationId}/ensure-folder`,
    {},
  );
  if (!data.data) {
    throw new Error("No se pudo preparar la carpeta del asistente");
  }
  return data.data;
};

export const getAssistantMessages = async (
  workspaceId: string,
  conversationId: string,
): Promise<MessageResponse[]> => {
  const { data } = await axiosInstance.get<Response<MessageResponse[]>>(
    `/${workspaceId}/assistant/messages/${conversationId}`,
  );
  if (!data.data) {
    throw new Error("No se pudo obtener los mensajes del asistente");
  }
  return data.data;
};

export const searchConversations = async (
  workspaceId: string,
  query: string,
): Promise<ConversationSearchResultItem[]> => {
  const { data } = await axiosInstance.post<
    Response<ConversationSearchResultItem[]>
  >(`/${workspaceId}/assistant/conversations/search`, { query });
  if (!data.data) {
    throw new Error("No se pudo buscar conversaciones");
  }
  return data.data;
};

export const getConversationById = async (
  workspaceId: string,
  id: string,
): Promise<GetConversationResponse> => {
  const { data } = await axiosInstance.get<Response<GetConversationResponse>>(
    `/${workspaceId}/assistant/conversations/${id}`,
  );
  if (!data.data) {
    throw new Error("No se pudo obtener la conversación");
  }
  return data.data;
};

export const sendAssistantMessage = async (
  workspaceId: string,
  conversationId: string,
  message: string,
  caseId: string | undefined,
  selectedFiles: File[] | undefined,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
  existingFileIds?: string[],
  onSearchLegalDocuments?: (payload: SearchLegalDocumentsStreamPayload) => void,
): Promise<void> => {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
  const apiUrl = API_URL.endsWith("/") ? API_URL : `${API_URL}/`;
  const formData = new FormData();
  formData.append("conversation_id", conversationId);
  formData.append("role", "lawyer");
  formData.append("content", message);

  if (caseId) {
    formData.append("case_id", caseId);
  }

  const uniqueExisting = [...new Set(existingFileIds ?? [])];
  uniqueExisting.forEach((fileId) => {
    formData.append("existing_file_ids", fileId);
  });

  selectedFiles?.forEach((file) => {
    formData.append("file", file, file.name);
  });

  const response = await fetch(`${apiUrl}${workspaceId}/assistant/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
    signal,
  });

  if (!response.ok) {
    let errorMessage = "Error al enviar el mensaje";
    try {
      const text = await response.text();
      if (text) {
        try {
          const json = JSON.parse(text) as Record<string, unknown>;
          const msg =
            typeof json.message === "string"
              ? json.message
              : typeof json.error === "string"
                ? json.error
                : text;
          errorMessage = msg || errorMessage;
        } catch {
          errorMessage = text;
        }
      }
    } catch {
      errorMessage = "Error al enviar el mensaje";
    }
    throw new Error(errorMessage);
  }

  if (!response.body) {
    throw new Error("No se recibió respuesta del servidor");
  }

  await processStreamResponse(response.body, onChunk, onSearchLegalDocuments);
};

export const updateConversation = async (
  workspaceId: string,
  id: string,
  title: string,
): Promise<void> => {
  await axiosInstance.put<Response<void>>(
    `/${workspaceId}/assistant/conversations/${id}`,
    {
      title,
    },
  );
};

export const updateConversationTitleWithAI = async (
  workspaceId: string,
  id: string,
  query?: string,
): Promise<void> => {
  await axiosInstance.patch<Response<void>>(
    `/${workspaceId}/assistant/conversations/${id}/title`,
    { query },
  );
};

export const deleteConversation = async (
  workspaceId: string,
  id: string,
): Promise<void> => {
  await axiosInstance.delete<Response<void>>(
    `/${workspaceId}/assistant/conversations/${id}`,
  );
};

export const improveAssistantPrompt = async (
  workspaceId: string,
  query: string,
): Promise<ImprovePromptResponse> => {
  const { data } = await axiosInstance.post<Response<ImprovePromptResponse>>(
    `/${workspaceId}/assistant/prompt/improve`,
    { query },
  );
  if (!data.data) {
    throw new Error("No se pudo mejorar la consulta");
  }
  return data.data;
};

export const refineAssistantPromptWithAnswers = async (
  workspaceId: string,
  query: string,
  questions: Array<{ question: string; answer: string }>,
): Promise<RefineWithAnswersResponse> => {
  const { data } = await axiosInstance.post<
    Response<RefineWithAnswersResponse>
  >(`/${workspaceId}/assistant/prompt/refine-with-answers`, {
    query,
    questions,
  });
  if (!data.data) {
    throw new Error("No se pudo refinar la consulta con tus respuestas");
  }
  return data.data;
};

export const speechToText = async (
  workspaceId: string,
  file: File,
): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file, file.name);

  const { data } = await axiosInstance.post<Response<string>>(
    `/${workspaceId}/assistant/messages/speech-to-text`,
    formData,
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el texto de la transcripción");
  }
  return data.data;
};
