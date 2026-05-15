import { ModuleFiles } from '../../../../../../types';
import { createDocumentFile } from '../data/initial_create.repository';

export const initialCreateDocumentService = async (
  workspaceId: string,
  name: string,
  module?: ModuleFiles,
  folderId?: string | null,
) => {
  return createDocumentFile(name, workspaceId, module, folderId);
};
