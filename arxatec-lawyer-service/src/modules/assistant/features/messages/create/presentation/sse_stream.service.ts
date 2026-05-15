import type { Response } from 'express';
import { Readable } from 'stream';
import { Buffer } from 'buffer';
import { fetch } from 'undici';

import { ASSISTANT_API_URL, logger } from '../../../../../../config';
import { parseSseBlock, recordAiUsage, sseEvent } from '../../../../../../utils';
import { assertWorkspaceAiCreditsAvailable } from '../../../../../../utils/plan_policy';
import {
  AI_ACTION,
  AI_PROVIDER,
  type AiAction,
  type AiProvider,
  type AiTokenUsage,
  type PlanSnapshot,
} from '../../../../../../types';
import type { CreatePayload } from '../domain/create.payload';
import type { AssistantMessageReferenceInput } from '../data/message.repository';
import {
  buildQuery,
  buildSimpleQuery,
  isFirstMessageInConversation,
} from './query_builder.service';
import { saveMessageAssistant } from './message_ingest.service';

type AssistantUsageMeta = AiTokenUsage & {
  action: AiAction;
  sequence: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAiAction(value: unknown): value is AiAction {
  return (
    typeof value === 'string' &&
    Object.values(AI_ACTION).includes(value as AiAction)
  );
}

function isAiProvider(value: unknown): value is AiProvider {
  return (
    typeof value === 'string' &&
    Object.values(AI_PROVIDER).includes(value as AiProvider)
  );
}

function readNonNegativeInteger(
  source: Record<string, unknown>,
  key: string,
): number | undefined {
  const value = source[key];

  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return undefined;
  }

  return Math.trunc(value);
}

function parseUsageEvent(
  rawData: string,
  sequence: number,
): AssistantUsageMeta | null {
  try {
    const parsed: unknown = JSON.parse(rawData);

    if (!isRecord(parsed)) return null;

    const rawAction = parsed.action;
    const provider = parsed.provider;
    const model = parsed.model;

    const action =
      rawAction === undefined || rawAction === null
        ? AI_ACTION.CHAT
        : isAiAction(rawAction)
          ? rawAction
          : null;

    if (!action) return null;
    if (!isAiProvider(provider)) return null;
    if (typeof model !== 'string' || model.trim() === '') return null;

    const inputTokens = readNonNegativeInteger(parsed, 'input_tokens') ?? 0;
    const outputTokens = readNonNegativeInteger(parsed, 'output_tokens') ?? 0;
    const totalTokens = inputTokens + outputTokens;

    if (totalTokens <= 0) {
      return null;
    }

    return {
      action,
      sequence,
      provider,
      model,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      total_tokens: totalTokens,
    };
  } catch {
    return null;
  }
}

function parseSearchLegalDocumentsReferences(
  rawData: string,
): AssistantMessageReferenceInput[] {
  try {
    const payload: unknown = JSON.parse(rawData);

    if (!isRecord(payload)) return [];

    const references = payload.references;
    if (!Array.isArray(references)) return [];

    return references.map((ref) => {
      if (!isRecord(ref)) {
        return {
          file_key: null,
          title_reference: null,
        };
      }

      const fileKey = ref.file_key;
      const titleRef = ref.title_reference;

      return {
        file_key: fileKey === undefined || fileKey === null ? null : String(fileKey),
        title_reference:
          titleRef === undefined || titleRef === null ? null : String(titleRef),
      };
    });
  } catch {
    return [];
  }
}

function buildAiUsageIdempotencyKey(params: {
  action: AiAction;
  conversationId: string;
  assistantMessageId: string;
  provider: AiProvider;
  model: string;
  sequence: number;
}): string {
  return [
    'assistant',
    params.action,
    `conversation:${params.conversationId}`,
    `message:${params.assistantMessageId}`,
    `provider:${params.provider}`,
    `model:${params.model}`,
    `sequence:${params.sequence}`,
  ].join(':');
}

export async function streamAssistantQueryAndSave(
  data: CreatePayload,
  userId: string,
  workspaceId: string,
  res: Response,
  plan: PlanSnapshot,
): Promise<void> {
  const isFirstMessage = await isFirstMessageInConversation(data.conversation_id);

  const query = isFirstMessage
    ? await buildQuery(data, userId, workspaceId)
    : buildSimpleQuery(data, workspaceId);

  logger.info({
    msg: 'Validando créditos de IA antes de consultar el chat del asistente',
    conversation_id: data.conversation_id,
    case_id: data.case_id ?? null,
    workspace_id: workspaceId,
    user_id: userId,
  });

  await assertWorkspaceAiCreditsAvailable(workspaceId);

  logger.info({
    msg: 'Créditos de IA disponibles para consultar el chat del asistente',
    conversation_id: data.conversation_id,
    case_id: data.case_id ?? null,
    workspace_id: workspaceId,
    user_id: userId,
  });

  const controller = new AbortController();

  let fullAnswer = '';
  let legalDocumentReferences: AssistantMessageReferenceInput[] = [];
  let isDone = false;
  let isAborted = false;
  const usageMetas: AssistantUsageMeta[] = [];

  res.on('close', () => {
    if (!isDone && !isAborted) {
      isAborted = true;
      controller.abort();

      if (fullAnswer.trim()) {
        saveMessageAssistant(
          data.conversation_id,
          data.case_id,
          fullAnswer,
          workspaceId,
          legalDocumentReferences.length ? legalDocumentReferences : undefined,
        ).catch((error) => {
          logger.error({
            msg: 'Error al guardar respuesta parcial del asistente',
            error,
            conversation_id: data.conversation_id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
          });
        });
      }
    }
  });

  const assistantRes = await fetch(`${ASSISTANT_API_URL}/assistant/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(query),
    signal: controller.signal,
  });

  if (!assistantRes.ok) {
    const bodyText = await assistantRes.text().catch(() => '');

    logger.error({
      msg: 'El asistente respondió con error al consultar el chat',
      status: assistantRes.status,
      body: bodyText || null,
      conversation_id: data.conversation_id,
      case_id: data.case_id ?? null,
      workspace_id: workspaceId,
      user_id: userId,
    });

    if (!res.headersSent) {
      res.status(assistantRes.status).send(bodyText || 'Error del asistente');
    }

    return;
  }

  if (!res.headersSent) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
  }

  if (!assistantRes.body) {
    logger.error({
      msg: 'El asistente no devolvió cuerpo de respuesta para el stream',
      conversation_id: data.conversation_id,
      case_id: data.case_id ?? null,
      workspace_id: workspaceId,
      user_id: userId,
    });

    res.write(sseEvent('error', 'No se recibió respuesta del asistente'));
    res.end();
    return;
  }

  const nodeStream = Readable.fromWeb(assistantRes.body);
  let sseBuffer = '';

  const processBufferedBlocks = (): void => {
    let separatorIndex: number;

    while ((separatorIndex = sseBuffer.indexOf('\n\n')) >= 0) {
      const block = sseBuffer.slice(0, separatorIndex);
      sseBuffer = sseBuffer.slice(separatorIndex + 2);

      const parsed = parseSseBlock(block);
      if (!parsed) continue;

      if (parsed.event === 'message') {
        fullAnswer += parsed.data;

        if (!res.writableEnded) {
          res.write(sseEvent('message', parsed.data));
        }

        continue;
      }

      if (parsed.event === 'status') {
        if (!res.writableEnded) {
          res.write(sseEvent('status', parsed.data));
        }

        continue;
      }

      if (parsed.event === 'search_legal_documents') {
        legalDocumentReferences = parseSearchLegalDocumentsReferences(parsed.data);

        try {
          const payload: unknown = JSON.parse(parsed.data);
          const referenceCount =
            isRecord(payload) && typeof payload.reference_count === 'number'
              ? payload.reference_count
              : legalDocumentReferences.length;

          const referencesPreview =
            isRecord(payload) && Array.isArray(payload.references)
              ? payload.references.slice(0, 5)
              : legalDocumentReferences.slice(0, 5);

          logger.info({
            msg: 'Referencias legales recibidas y reenviadas al cliente',
            conversation_id: data.conversation_id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
            reference_count: referenceCount,
            references_preview: referencesPreview,
          });
        } catch (error) {
          logger.error({
            msg: 'No se pudo interpretar el evento de referencias legales',
            error,
            raw: parsed.data,
            conversation_id: data.conversation_id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
          });
        }

        if (!res.writableEnded) {
          res.write(sseEvent('search_legal_documents', parsed.data));
        }

        continue;
      }

      if (parsed.event === 'usage') {
        const usage = parseUsageEvent(parsed.data, usageMetas.length);

        if (!usage) {
          logger.error({
            msg: 'No se pudo interpretar el uso de tokens recibido desde el asistente',
            raw: parsed.data,
            conversation_id: data.conversation_id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
          });

          continue;
        }

        usageMetas.push(usage);

        logger.info({
          msg: 'Uso de tokens recibido desde el asistente',
          conversation_id: data.conversation_id,
          case_id: data.case_id ?? null,
          workspace_id: workspaceId,
          user_id: userId,
          action: usage.action,
          provider: usage.provider,
          model: usage.model,
          input_tokens: usage.input_tokens,
          output_tokens: usage.output_tokens,
          total_tokens: usage.total_tokens,
          sequence: usage.sequence,
        });

        continue;
      }

      if (parsed.event === 'done') {
        isDone = true;

        if (!res.writableEnded) {
          res.write(sseEvent('done', '[DONE]'));
        }
      }
    }
  };

  try {
    for await (const chunk of nodeStream) {
      if (isAborted || res.writableEnded) break;

      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      sseBuffer += buf.toString('utf8');

      processBufferedBlocks();

      if (isDone) break;
    }

    if (!isAborted) {
      processBufferedBlocks();

      if (isDone) {
        const assistantMessage = await saveMessageAssistant(
          data.conversation_id,
          data.case_id,
          fullAnswer,
          workspaceId,
          legalDocumentReferences.length ? legalDocumentReferences : undefined,
        );

        logger.info({
          msg: 'Respuesta del asistente guardada correctamente',
          conversation_id: data.conversation_id,
          assistant_message_id: assistantMessage.id,
          case_id: data.case_id ?? null,
          workspace_id: workspaceId,
          user_id: userId,
        });

        const hasLegalSearchUsage = usageMetas.some(
          (usage) => usage.action === AI_ACTION.LEGAL_SEARCH,
        );

        const hasChatUsage = usageMetas.some(
          (usage) => usage.action === AI_ACTION.CHAT,
        );

        if (!hasLegalSearchUsage) {
          logger.info({
            msg: 'No se recibió metadata de uso para búsqueda legal en este mensaje',
            conversation_id: data.conversation_id,
            assistant_message_id: assistantMessage.id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
          });
        }

        if (!hasChatUsage) {
          logger.warn({
            msg: 'No se recibió metadata de uso para el chat principal',
            conversation_id: data.conversation_id,
            assistant_message_id: assistantMessage.id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
          });
        }

        if (usageMetas.length === 0) {
          logger.warn({
            msg: 'El asistente finalizó sin metadata de uso; no se registró cobro de IA para este mensaje',
            conversation_id: data.conversation_id,
            assistant_message_id: assistantMessage.id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
          });
        }

        for (const usageMeta of usageMetas) {
          await recordAiUsage(
            {
              workspace_id: workspaceId,
              user_id: userId,
              credits_limit: Number(plan.credits_limit),
              action: usageMeta.action,
              provider: usageMeta.provider,
              model: usageMeta.model,
              input_tokens: usageMeta.input_tokens,
              output_tokens: usageMeta.output_tokens,
              total_tokens: usageMeta.total_tokens,
              reference_id: assistantMessage.id,
              idempotency_key: buildAiUsageIdempotencyKey({
                action: usageMeta.action,
                conversationId: data.conversation_id,
                assistantMessageId: assistantMessage.id,
                provider: usageMeta.provider,
                model: usageMeta.model,
                sequence: usageMeta.sequence,
              }),
            },
            {
              enforceLimit: false,
            },
          );

          logger.info({
            msg: 'Uso de IA del asistente registrado correctamente',
            conversation_id: data.conversation_id,
            assistant_message_id: assistantMessage.id,
            case_id: data.case_id ?? null,
            workspace_id: workspaceId,
            user_id: userId,
            action: usageMeta.action,
            provider: usageMeta.provider,
            model: usageMeta.model,
            input_tokens: usageMeta.input_tokens,
            output_tokens: usageMeta.output_tokens,
            total_tokens: usageMeta.total_tokens,
            sequence: usageMeta.sequence,
          });
        }
      }
    }
  } catch (error: unknown) {
    if (error instanceof Error && (error.name === 'AbortError' || isAborted)) {
      logger.info({
        msg: 'Consulta al asistente abortada por cierre de conexión del cliente',
        conversation_id: data.conversation_id,
        case_id: data.case_id ?? null,
        workspace_id: workspaceId,
        user_id: userId,
      });
    } else {
      logger.error({
        msg: 'Error durante el stream del chat del asistente',
        error,
        conversation_id: data.conversation_id,
        case_id: data.case_id ?? null,
        workspace_id: workspaceId,
        user_id: userId,
      });

      throw error;
    }
  } finally {
    nodeStream.destroy();

    if (!res.writableEnded && fullAnswer.trim() !== '' && !isDone) {
      try {
        res.write(sseEvent('done', '[DONE]'));
      } catch {
        // socket cerrado
      }
    }

    if (!res.writableEnded) {
      res.end();
    }
  }
}