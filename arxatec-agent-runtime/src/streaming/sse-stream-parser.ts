import type { SseOutboundEvent } from '../contracts';

export function parseSseBlock(block: string): SseOutboundEvent | null {
  const lines = block.split('\n').map((l) => l.replace(/\r$/, ''));
  if (lines.every((l) => l.length === 0)) return null;

  let eventName = 'message';
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim();
      continue;
    }
    if (line.startsWith('data:')) {
      let value = line.slice(5);
      if (value.startsWith(' ')) value = value.slice(1);
      dataLines.push(value);
    }
  }

  const data = dataLines.join('\n');
  const event = eventName as SseOutboundEvent['event'];

  if (
    event === 'message' ||
    event === 'status' ||
    event === 'search_legal_documents' ||
    event === 'usage' ||
    event === 'done' ||
    event === 'error' ||
    event === 'agent_decision_graph' ||
    event === 'agent_patch_plan'
  ) {
    return { event, data };
  }

  return { event: 'message', data };
}

export async function consumeFetchSseStream(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: SseOutboundEvent) => void | Promise<void>,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let separator: number;
    while ((separator = buffer.indexOf('\n\n')) >= 0) {
      const block = buffer.slice(0, separator);
      buffer = buffer.slice(separator + 2);
      const parsed = parseSseBlock(block);
      if (parsed) await onEvent(parsed);
    }
  }
}
