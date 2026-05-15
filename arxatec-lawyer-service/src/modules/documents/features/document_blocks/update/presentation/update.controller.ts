import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { UpdateDocumentBlockSchema } from '../domain/update.schema';
import { updateDocumentBlockService } from './update.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const updateDocumentBlockController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  
  const { document_id, block_id, block } = UpdateDocumentBlockSchema.parse({
    ...req.params,
    block: req.body,
  });

  const documentBlocks = await updateDocumentBlockService(document_id, workspace.id, block_id, block);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_BLOCKS_UPDATED_SUCCESSFULLY,
        req.path,
        documentBlocks,
      ),
    );
};
