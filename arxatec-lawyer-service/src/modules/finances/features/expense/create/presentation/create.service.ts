import { CreateRequest } from '../domain/create.payload';
import { createExpense } from '../data/create.repository';

export function createService(request: CreateRequest, userId: string, workspaceId: string) {
  return createExpense(request, userId, workspaceId);
}
