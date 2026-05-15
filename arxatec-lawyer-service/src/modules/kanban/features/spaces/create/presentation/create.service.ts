import { createSpace } from '../data/create.repository';
import { CreateRequest } from '../domain/create.payload';

export async function createService(request: CreateRequest, workspaceId: string) {
  await createSpace({
    name: request.name,
    icon: request.icon,
    workspace_id: workspaceId,
  });
}
