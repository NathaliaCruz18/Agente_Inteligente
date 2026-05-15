import { AppError } from '../../../../../../utils';
import {
  HttpStatusCodes,
  ASSISTANT_MESSAGES,
  LLAMA_3_1_8B_INSTANT,
} from '../../../../../../constants';
import {
  findConversationWithMessages,
  updateConversationTitle,
} from '../data/update_title.repository';
import type { UpdateTitleResponse } from '../domain/update_title.payload';
import { getLlmClient } from '../../../../../../infrastructure/llm';
import { findAssistantFolderByName } from '../../../messages/create/data/conversation.repository';
import { updateFolderName } from '../../../../../documents/features/folders/change_name/data/change_name.repository';

async function generateTitleFromAI(query?: string): Promise<string> {
  try {
    const client = getLlmClient(LLAMA_3_1_8B_INSTANT, 50);

    const systemPrompt =
      'Eres un asistente que genera títulos breves y descriptivos para conversaciones. Responde SOLO con el título, sin explicaciones adicionales. Máximo 50 caracteres.';
    const humanPrompt = `Basándote en esta conversación y el siguiente contexto, genera un título breve y descriptivo:\n\nContexto adicional: ${query}`;

    const title = await client.generate(humanPrompt, systemPrompt);
    return title.trim().slice(0, 50);
  } catch {
    return 'Consulta sin título';
  }
}

export async function updateTitleService(
  conversationId: string,
  workspaceId: string,
  query?: string,
): Promise<UpdateTitleResponse> {
  const conversation = await findConversationWithMessages(conversationId, workspaceId);

  if (!conversation) {
    throw new AppError(ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const generatedTitle = await generateTitleFromAI(query);

  const oldFolderName = `${conversation.title ?? 'Conversación'} - ${conversationId}`;
  const folder = await findAssistantFolderByName(workspaceId, oldFolderName);

  const updated = await updateConversationTitle(conversationId, generatedTitle);

  if (folder != null) {
    const newFolderName = `${generatedTitle} - ${conversationId}`;
    await updateFolderName(folder.id, newFolderName);
  }

  return {
    id: updated.id,
    title: updated.title,
    updated_at: updated.updated_at,
  };
}
