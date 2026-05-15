import { CreateRequest } from '../domain/create.payload';
import { createIncome } from '../data/create.repository';

export function createService(request: CreateRequest, userId: string, workspaceId: string) {
  return createIncome(request, userId, workspaceId);
}
