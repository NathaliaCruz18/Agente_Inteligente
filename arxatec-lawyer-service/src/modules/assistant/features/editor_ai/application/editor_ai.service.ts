import type { Response } from 'express';
import { Groq } from 'groq-sdk';
import { GROQ_API_KEY } from '../../../../../config';
import { ASSISTANT_DEFAULT_CHAT_MODEL } from '../../../../../constants/llm';
import { sseEvent } from '../../../../../utils';
import { EditorAiSchemaType } from '../domain/editor_ai.schema';
import {
  EDIT_MODE_PROMPT,
  GENERATE_MODE_PROMPT,
  CHAT_MODE_PROMPT,
  FORMAT_MODE_PROMPT,
} from '../infrastructure/editor_ai.prompts';
import {
  saveMessageUser,
  saveMessageAssistant,
} from '../../messages/create/presentation/message_ingest.service';
import { ACTOR_TYPE } from '../../../../../types';

function detectIntent(prompt: string): 'format' | 'rewrite' | 'analyze' {
  const p = prompt.toLowerCase();
  if (
    p.includes('lista') ||
    p.includes('enumera') ||
    p.includes('viñeta') ||
    p.includes('formato') ||
    p.includes('tabla') ||
    p.includes('negrita') ||
    p.includes('punto')
  ) {
    return 'format';
  }
  return 'rewrite';
}

function isStructureOnlyChange(original: string, output: string): boolean {
  const clean = (s: string) =>
    s
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return clean(original) === clean(output);
}

function cleanHtml(html: string): string {
  if (!html) return '';
  let cleaned = html
    .replace(/<li>\s*(<[^>]*>)*\s*(\d+|[a-zA-Z]|[ivxIVX]+)[\s.)-]\s*(<\/[^>]*>)*\s*/gi, '<li>$1')
    .replace(/&nbsp;/g, ' ');

  const emptyTagRegex = /<(p|h[1-6]|li|div|span|b|i|u)>\s*(<br\/?>|\s)*\s*<\/\1>/gi;
  let prev;
  do {
    prev = cleaned;
    cleaned = cleaned.replace(emptyTagRegex, '');
  } while (cleaned !== prev);

  return cleaned.trim();
}

async function callGroq(
  groq: Groq,
  systemPrompt: string,
  userPrompt: string,
  temperature: number,
  res: Response,
  shouldStream: boolean,
  history: { role: 'user' | 'assistant'; content: string }[] = [],
): Promise<string> {
  const messages: Groq.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userPrompt },
  ];

  const stream = await groq.chat.completions.create({
    messages,
    model: ASSISTANT_DEFAULT_CHAT_MODEL,
    temperature: temperature,
    stream: true,
  });

  let fullContent = '';
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) {
      fullContent += content;
      if (shouldStream && !res.writableEnded) {
        res.write(sseEvent('message', content));
      }
    }
  }
  return fullContent;
}

export async function editorAiService(
  data: EditorAiSchemaType,
  _userId: string,
  _workspaceId: string,
  res: Response,
) {
  if (!GROQ_API_KEY) {
    if (!res.headersSent) res.status(500).send('GROQ_API_KEY no configurada');
    return;
  }

  const groq = new Groq({ apiKey: GROQ_API_KEY });
  const intent = detectIntent(data.prompt);

  let systemPrompt = '';
  let temperature = 0.3;
  let shouldBuffer = false;

  switch (data.mode) {
    case 'edit':
      if (intent === 'format') {
        systemPrompt = FORMAT_MODE_PROMPT;
        temperature = 0.1;
        shouldBuffer = true;
      } else {
        systemPrompt = EDIT_MODE_PROMPT(data.context?.parentNode, data.context?.isInline);
        temperature = 0.2;
      }
      break;
    case 'generate':
      systemPrompt = GENERATE_MODE_PROMPT;
      temperature = 0.4;
      break;
    case 'chat':
      systemPrompt = CHAT_MODE_PROMPT;
      temperature = 0.3;
      break;
    default:
      systemPrompt = CHAT_MODE_PROMPT;
  }

  const contextPrefix =
    data.mode === 'chat'
      ? `[DOCUMENTO DE REFERENCIA]:\n${data.content}\n\n`
      : `[CONTENIDO ORIGINAL]:\n${data.content}\n\n`;

  const finalUserPrompt = `${contextPrefix}[INSTRUCCIÓN]:\n${data.prompt}`;

  try {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      if ('flushHeaders' in res) (res as unknown as { flushHeaders: () => void }).flushHeaders();
    }

    if (data.conversation_id) {
      try {
        await saveMessageUser(
          {
            conversation_id: data.conversation_id,
            content: data.prompt,
            role: ACTOR_TYPE.LAWYER,
            case_id: data.case_id || undefined,
          },
          _workspaceId,
        );
      } catch {
        /* empty */
      }
    }

    let result = await callGroq(
      groq,
      systemPrompt,
      finalUserPrompt,
      temperature,
      res,
      !shouldBuffer,
      data.history,
    );

    if (data.conversation_id) {
      try {
        await saveMessageAssistant(
          data.conversation_id,
          data.case_id || undefined,
          result,
          _workspaceId,
        );
      } catch {
        /* ignore */
      }
    }

    if (shouldBuffer && intent === 'format') {
      const isValid = isStructureOnlyChange(data.content, result);
      if (!isValid) {
        const strictPrompt = `${systemPrompt}\nSTRICT ERROR: You changed the words. DO NOT PARAPHRASE. Keep original text 100% identical.`;
        result = await callGroq(groq, strictPrompt, finalUserPrompt, 0.1, res, false, data.history);
      }

      if (!res.writableEnded) {
        res.write(sseEvent('message', cleanHtml(result)));
      }
    }

    if (!res.writableEnded) {
      res.write(sseEvent('done', '[DONE]'));
      res.end();
    }
  } catch {
    if (!res.writableEnded) {
      if (!res.headersSent) res.status(500).send('Error procesando IA');
      else {
        res.write(sseEvent('error', 'Error en el proceso de IA'));
        res.end();
      }
    }
  }
}
