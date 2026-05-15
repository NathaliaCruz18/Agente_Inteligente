import { MODULES_FILES } from '../../../../../../types';
import { persistDraftContactWithAttachmentsFolder } from '../data/create_draft.repository';

export type CreateDraftResult = { contact_id: string; folder_id: string };

export function createDraftService(workspace_id: string): Promise<CreateDraftResult> {
  return persistDraftContactWithAttachmentsFolder({
    workspace_id,
    module: MODULES_FILES.CONTACTS,
  });
}