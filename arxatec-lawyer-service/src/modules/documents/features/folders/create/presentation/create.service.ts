import type { CreateFolderRequest } from '../domain/create.payload';
import { createFolderWithChecks } from '../data/create.repository';
import type { ModuleFiles } from '../../../../../../types';

export async function createService(request: CreateFolderRequest, workspace_id: string) {
  return createFolderWithChecks({
    name: request.name,
    workspace_id,
    parent_id: request.parent_id ?? null,
    module: request.module as ModuleFiles,
    case_id: request.case_id,
  });
}
