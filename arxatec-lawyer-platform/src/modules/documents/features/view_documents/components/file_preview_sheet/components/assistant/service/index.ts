import { API_URL } from "@/config";
import { LOCAL_STORAGE_KEYS } from "@/constants";

export const sendAssistantMessage = async (
  id: string,
  message: string,
  workspaceId: string,
  onChunk: (chunk: string) => void
): Promise<void> => {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
  const apiUrl = API_URL.endsWith("/") ? API_URL : `${API_URL}/`;

  const response = await fetch(`${apiUrl}${workspaceId}/files/assistant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      file_id: id,
      question: message,
    }),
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

  await processStreamResponse(response.body, onChunk);
};

const processStreamResponse = async (
  stream: ReadableStream<Uint8Array>,
  onChunk: (chunk: string) => void
) => {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventType = "message";
  let dataLines: string[] = [];
  let doneSeen = false;

  const flushEvent = () => {
    const data = dataLines;
    const currentEvent = eventType;
    eventType = "message";
    dataLines = [];

    if (data.length === 0) return;

    const joined = data.join("\n");
    if (joined.trim() === "[DONE]") {
      doneSeen = true;
      return;
    }

    if (currentEvent === "error") {
      throw new Error(joined || "Error del asistente");
    }

    for (const part of data) {
      if (part === "") onChunk("\n");
      else onChunk(part);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let newlineIndex;
    // Process all complete lines in the buffer
    while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, newlineIndex);
      buffer = buffer.slice(newlineIndex + 1);
      const cleanLine = line.endsWith("\r") ? line.slice(0, -1) : line;

      if (cleanLine === "") {
        flushEvent();
        continue;
      }

      if (cleanLine.startsWith("event:")) {
        eventType = cleanLine.slice(6).trim() || "message";
        continue;
      }

      if (!cleanLine.startsWith("data:")) continue;

      let content = cleanLine.slice(5);
      if (content.startsWith(" ")) {
        content = content.slice(1);
      }
      dataLines.push(content);
    }
  }

  if (buffer.length > 0) {
    const cleanLine = buffer.endsWith("\r") ? buffer.slice(0, -1) : buffer;
    if (cleanLine.startsWith("event:")) {
      eventType = cleanLine.slice(6).trim() || "message";
    } else if (cleanLine.startsWith("data:")) {
      let content = cleanLine.slice(5);
      if (content.startsWith(" ")) content = content.slice(1);
      dataLines.push(content);
    }
  }

  flushEvent();
  if (!doneSeen) {
    throw new Error("La respuesta del asistente se interrumpió");
  }
};
