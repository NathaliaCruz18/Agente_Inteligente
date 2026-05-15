export function sseEvent(event: string, data: string): string {
  const normalized = data.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const parts = normalized.split('\n');
  let out = `event: ${event}\n`;
  for (const part of parts) {
    if (part === '') out += 'data:\n';
    else out += `data: ${part}\n`;
  }
  out += '\n';
  return out;
}

export function parseSseLine(line: string): { chunk: string; done: boolean } {
  const cleanLine = line.endsWith('\r') ? line.slice(0, -1) : line;

  if (!cleanLine.startsWith('data:')) return { chunk: '', done: false };

  let content = cleanLine.slice(5);
  if (content.startsWith(' ')) content = content.slice(1);

  if (content.trim() === '[DONE]') return { chunk: '', done: true };
  if (content.trim() === 'Pensando...') return { chunk: '', done: false };

  if (content === '') return { chunk: '\n', done: false };

  return { chunk: content, done: false };
}

export type ParsedSseEvent =
  | { event: 'message'; data: string }
  | { event: 'usage'; data: string }
  | { event: 'done'; data: string }
  | { event: 'status'; data: string }
  | { event: 'search_legal_documents'; data: string }
  | null;

export function parseSseBlock(block: string): ParsedSseEvent {
  const lines = block
    .split('\n')
    .map((line) => line.replace(/\r$/, ''));

  if (lines.every((line) => line.length === 0)) {
    return null;
  }

  let eventName = 'message';
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim();
      continue;
    }

    if (line.startsWith('data:')) {
      let value = line.slice(5);

      if (value.startsWith(' ')) {
        value = value.slice(1);
      }

      dataLines.push(value);
    }
  }

  const data = dataLines.join('\n');

  if (eventName === 'usage') {
    return { event: 'usage', data };
  }

  if (eventName === 'done') {
    return { event: 'done', data };
  }

  if (eventName === 'status') {
    return { event: 'status', data };
  }

  if (eventName === 'search_legal_documents') {
    return { event: 'search_legal_documents', data };
  }

  return { event: 'message', data };
}