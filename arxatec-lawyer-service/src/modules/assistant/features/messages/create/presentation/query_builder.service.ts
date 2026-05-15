import {
  ASSISTANT_DEFAULT_CHAT_MODEL,
  ASSISTANT_DEFAULT_CHAT_PROVIDER,
} from '../../../../../../constants/llm';
import { buildAssistantQueryPayload } from '../utils';
import type { CreatePayload } from '../domain/create.payload';
import {
  getCaseDetails,
  getClientByCase,
  getEventsByCase,
  getNotesByCase,
  getTasksByCase,
  getUserDetails,
} from '../data/case_context.repository';
import { getConversationMessagesCount } from '../data/conversation.repository';

function withDefaultChatModel<T extends object>(payload: T) {
  return {
    ...payload,
    provider: ASSISTANT_DEFAULT_CHAT_PROVIDER,
    model: ASSISTANT_DEFAULT_CHAT_MODEL,
  };
}

export async function isFirstMessageInConversation(
  conversationId: string,
): Promise<boolean> {
  const messagesCount = await getConversationMessagesCount(conversationId);
  return messagesCount <= 1;
}

export function buildSimpleQuery(data: CreatePayload, workspaceId: string) {
  return withDefaultChatModel({
    question: data.content,
    conversation_id: data.conversation_id,
    workspace_id: workspaceId,
  });
}

export async function buildQuery(
  data: CreatePayload,
  userId: string,
  workspaceId: string,
) {
  const [user] = await getUserDetails(userId);

  if (data.case_id) {
    const [caseWithContact, tasks, notes, events, caseDetail] = await Promise.all([
      getClientByCase(data.case_id),
      getTasksByCase(data.case_id),
      getNotesByCase(data.case_id),
      getEventsByCase(data.case_id),
      getCaseDetails(data.case_id),
    ]);

    const normalizedTasks = tasks.map((task) => ({
      ...task,
      title: task.title ?? '',
    }));

    return withDefaultChatModel(
      buildAssistantQueryPayload({
        data,
        workspaceId,
        user,
        caseData: {
          caseId: data.case_id,
          clientByCase: caseWithContact
            ? {
              contact: caseWithContact.contact
                ? {
                  full_name: caseWithContact.contact.full_name ?? '',
                  email: caseWithContact.contact.email ?? '',
                  phone: caseWithContact.contact.phone ?? '',
                  dni: caseWithContact.contact.dni ?? '',
                }
                : null,
            }
            : null,
          tasks: normalizedTasks,
          notes,
          events,
          caseDetail,
        },
      }),
    );
  }

  return withDefaultChatModel(
    buildAssistantQueryPayload({
      data,
      workspaceId,
      user,
    }),
  );
}