import { MODULES_FILES } from '../../../../../../types';
import { toPrismaModuleFile } from '../../../../../../infrastructure/mappers/documents';
import { persistDraftExpenseWithAttachmentsFolder } from '../data/create_draft.repository';

export type CreateDraftResult = { expense_id: string; folder_id: string };

export function createDraftService(
  workspace_id: string,
  user_id: string,
): Promise<CreateDraftResult> {
  const prismaModule = toPrismaModuleFile(MODULES_FILES.FINANCES);
  return persistDraftExpenseWithAttachmentsFolder({
    workspace_id,
    created_by_user_id: user_id,
    module: prismaModule,
  });
}
