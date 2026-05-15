export type SearchLegalDocumentsStreamPayload = {
  reference_count: number;
  references: Array<{
    file_key?: string | null;
    title_reference?: string | null;
  }>;
};

export const processStreamResponse = async (
  stream: ReadableStream<Uint8Array>,
  onChunk: (chunk: string) => void,
  onSearchLegalDocuments?: (payload: SearchLegalDocumentsStreamPayload) => void
) => {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventType = "message";
  let dataLines: string[] = [];
  let doneSeen = false;
  let sawMessageEvent = false;

  const flushEvent = () => {
    const data = dataLines;
    const currentEvent = eventType;
    eventType = "message";
    dataLines = [];

    if (data.length === 0) {
      if (currentEvent === "done") {
        doneSeen = true;
      }
      return;
    }

    const joined = data.join("\n");
    if (joined.trim() === "[DONE]" || currentEvent === "done") {
      doneSeen = true;
      return;
    }

    if (currentEvent === "error") {
      throw new Error(joined || "Error del asistente");
    }

    if (currentEvent === "usage") {
      return;
    }

    if (currentEvent === "search_legal_documents") {
      try {
        const payload = JSON.parse(joined) as SearchLegalDocumentsStreamPayload;
        console.log(payload);
        onSearchLegalDocuments?.(payload);
      } catch {
        /* payload inválido */
      }
      return;
    }

    if (currentEvent === "message") {
      sawMessageEvent = true;
    }

    for (const part of data) {
      if (part === "") onChunk("\n");
      else onChunk(part);
    }
  };

  const processLine = (cleanLine: string) => {
    if (cleanLine === "") {
      flushEvent();
      return;
    }

    if (cleanLine.startsWith("event:")) {
      eventType = cleanLine.slice(6).trim() || "message";
      return;
    }

    if (!cleanLine.startsWith("data:")) return;

    let content = cleanLine.slice(5);
    if (content.startsWith(" ")) {
      content = content.slice(1);
    }
    dataLines.push(content);
  };

  const drainBufferLines = () => {
    let newlineIndex: number;
    while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, newlineIndex);
      buffer = buffer.slice(newlineIndex + 1);
      const cleanLine = line.endsWith("\r") ? line.slice(0, -1) : line;
      processLine(cleanLine);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    drainBufferLines();
  }

  buffer += decoder.decode();

  drainBufferLines();

  if (buffer.length > 0) {
    const cleanLine = buffer.endsWith("\r") ? buffer.slice(0, -1) : buffer;
    processLine(cleanLine);
  }

  flushEvent();

  if (!doneSeen && sawMessageEvent) {
    doneSeen = true;
  }

  if (!doneSeen) {
    throw new Error("La respuesta del asistente se interrumpió");
  }
};
