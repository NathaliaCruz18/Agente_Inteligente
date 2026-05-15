import { ACTOR_TYPE } from '../../../../../../types';
import type { CreatePayload } from '../domain/create.payload';
import { markConversationNotDraft } from '../data/conversation.repository';
import {
  createAssistantMessage,
  createAssistantMessageReferences,
  type AssistantMessageReferenceInput,
} from '../data/message.repository';

export async function saveMessageUser(data: CreatePayload, _workspaceId: string) {
  await createAssistantMessage(data);
  await markConversationNotDraft(data.conversation_id);
}

export async function saveMessageAssistant(
  conversation_id: string,
  case_id: string | undefined,
  answer: string,
  _workspaceId: string,
  legalReferences?: AssistantMessageReferenceInput[],
) {
  const answerObj: CreatePayload = {
    conversation_id,
    case_id,
    role: ACTOR_TYPE.ASSISTANT,
    content: answer,
  };

  const messageAssistant = await createAssistantMessage(answerObj);

  if (legalReferences?.length) {
    await createAssistantMessageReferences(messageAssistant.id, legalReferences);
  }

  return messageAssistant;
}