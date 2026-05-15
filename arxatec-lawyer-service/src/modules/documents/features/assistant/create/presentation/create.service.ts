import { CreatePayload } from '../domain/create.payload';
import { ASSISTANT_API_URL } from '../../../../../../config';
import { Response } from 'express';
import { fetch } from 'undici';
import { Readable } from 'stream';
import { StringDecoder } from 'string_decoder';
import { Buffer } from 'buffer';
import { parseSseLine, sseEvent } from '../../../../../../utils';

export async function createService(
  data: CreatePayload,
  user_id: string,
  workspaceId: string,
  res: Response,
) {
  try {
    const query = await buildQuery(data.file_id, workspaceId, data.question);
    const assistantRes = await fetch(`${ASSISTANT_API_URL}/files/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query),
    });

    if (!assistantRes.ok) {
      const bodyText = await assistantRes.text().catch(() => '');
      res.status(assistantRes.status).send(bodyText || 'Error del asistente');
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    if (!assistantRes.body) {
      res.write(sseEvent('error', 'No se recibió respuesta del asistente'));
      res.end();
      return;
    }

    const nodeStream = Readable.fromWeb(assistantRes.body);
    const decoder = new StringDecoder('utf8');
    let sseBuffer = '';
    let isDone = false;

    const processBufferedLines = () => {
      let newlineIndex: number;
      while ((newlineIndex = sseBuffer.indexOf('\n')) >= 0) {
        const line = sseBuffer.slice(0, newlineIndex);
        sseBuffer = sseBuffer.slice(newlineIndex + 1);
        const parsed = parseSseLine(line);
        if (parsed.done) {
          isDone = true;
        }
      }
    };

    for await (const chunk of nodeStream) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      if (res.writableEnded) break;
      res.write(buf);

      sseBuffer += decoder.write(buf);
      processBufferedLines();
      if (isDone) break;
    }

    const tail = decoder.end();
    if (tail) {
      sseBuffer += tail;
    }

    processBufferedLines();
    if (sseBuffer.length > 0) {
      const parsed = parseSseLine(sseBuffer);
      if (parsed.done) {
        isDone = true;
      }
      sseBuffer = '';
    }

    if (!isDone) {
      throw new Error('La respuesta del asistente se interrumpió');
    }

    nodeStream.destroy();

    res.end();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error inesperado';

    if (!res.headersSent) {
      res.status(500).send(message);
      return;
    }

    if (!res.writableEnded) {
      res.write(sseEvent('error', message));
      res.end();
    }
  }
}

async function buildQuery(file_id: string, workspaceId: string, question: string) {
  const query = {
    question: question,
    file_id: file_id,
    workspace_id: workspaceId,
  };

  return query;
}
