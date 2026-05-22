import type { Express, Response } from 'express';

import {
  AppError,
  buildHttpResponse,
  sseEvent,
} from '../../../../../../utils';
import {
  ASSISTANT_MESSAGES,
  HttpStatusCodes,
  PLANS_MIDDLEWARE_MESSAGES,
} from '../../../../../../constants';
import { logger } from '../../../../../../config';
import { assertWorkspaceAiCreditsAvailable } from '../../../../../../utils/plan_policy';
import type { PlanSnapshot } from '../../../../../../types';
import type { CreatePayload } from '../domain/create.payload';
import { validateConversationBelongsToWorkspace } from '../data/conversation.repository';
import { handleMessageWithFiles } from './file_upload.service';
import { saveMessageUser } from './message_ingest.service';
import { isAgentRuntimeEnabled } from '../../../../../../infrastructure/agent_runtime';
import { streamAgentRuntimeTurn } from './stream_agent_runtime.service';
import { streamAssistantQueryAndSave } from './sse_stream.service';

export async function createService(
  data: CreatePayload,
  userId: string,
  workspaceId: string,
  res: Response,
  files?: Express.Multer.File[],
  plan?: PlanSnapshot,
  requestPath = '/',
): Promise<void> {
  try {
    if (!plan) {
      throw new AppError(
        PLANS_MIDDLEWARE_MESSAGES.PLAN_CONTEXT_REQUIRED_ERROR,
        HttpStatusCodes.FORBIDDEN.code,
      );
    }

    const conversationBelongsToWorkspace =
      await validateConversationBelongsToWorkspace(
        data.conversation_id,
        workspaceId,
      );

    if (!conversationBelongsToWorkspace) {
      throw new AppError(
        ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }

    logger.info({
      msg: 'Validando créditos de IA antes de procesar mensaje del asistente',
      conversation_id: data.conversation_id,
      case_id: data.case_id ?? null,
      workspace_id: workspaceId,
      user_id: userId,
      has_files: (files?.length ?? 0) > 0,
      existing_file_ids_count: data.existing_file_ids?.length ?? 0,
    });

    await assertWorkspaceAiCreditsAvailable(workspaceId);

    logger.info({
      msg: 'Créditos de IA disponibles para procesar mensaje del asistente',
      conversation_id: data.conversation_id,
      case_id: data.case_id ?? null,
      workspace_id: workspaceId,
      user_id: userId,
    });

    const existingFileIds = [...new Set(data.existing_file_ids ?? [])];

    if ((files?.length ?? 0) > 0 || existingFileIds.length > 0) {
      await handleMessageWithFiles(
        data,
        files ?? [],
        userId,
        workspaceId,
        res,
        plan,
        existingFileIds,
      );

      return;
    }

    await saveMessageUser(data, workspaceId);

    if (isAgentRuntimeEnabled()) {
      await streamAgentRuntimeTurn(data, userId, workspaceId, res, plan);
      return;
    }

    await streamAssistantQueryAndSave(data, userId, workspaceId, res, plan);
  } catch (error) {
    const statusCode =
      error instanceof AppError
        ? error.statusCode
        : HttpStatusCodes.INTERNAL_SERVER_ERROR.code;

    const message =
      error instanceof Error
        ? error.message
        : ASSISTANT_MESSAGES.UNKNOWN_ERROR;

    logger.error({
      msg: 'Error al procesar mensaje del asistente',
      error,
      status_code: statusCode,
      conversation_id: data.conversation_id,
      case_id: data.case_id ?? null,
      workspace_id: workspaceId,
      user_id: userId,
    });

    if (!res.headersSent) {
      res
        .status(statusCode)
        .json(buildHttpResponse(statusCode, message, requestPath));

      return;
    }

    if (!res.writableEnded) {
      res.write(sseEvent('error', message));
      res.end();
    }
  }
}