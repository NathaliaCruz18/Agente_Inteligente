import { API_URL } from "@/config";
import { LOCAL_STORAGE_KEYS } from "@/constants/local_storage";
import { processStreamResponse } from "@/utilities";

export const sendEditorAiCommand = async (
  workspaceId: string,
  payload: unknown,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<void> => {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
  const apiUrl = API_URL.endsWith("/") ? API_URL : `${API_URL}/`;

  const response = await fetch(
    `${apiUrl}${workspaceId}/assistant/editor-command`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      signal,
    },
  );

  if (!response.ok) {
    throw new Error("Error al procesar el comando de IA");
  }

  if (!response.body) {
    throw new Error("No se recibió respuesta del asistente");
  }

  await processStreamResponse(response.body, onChunk);
};
