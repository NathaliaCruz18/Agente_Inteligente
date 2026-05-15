import { CreateRequest } from '../domain/create.payload';
import { createConversation } from '../data/create.repository';

export async function createService(createRequest: CreateRequest, workspaceId: string) {
  return createConversation({
    title: createRequest.title ?? null,
    workspace_id: workspaceId,
  });
}

