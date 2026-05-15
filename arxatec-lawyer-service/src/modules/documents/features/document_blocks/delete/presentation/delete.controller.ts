import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DeleteDocumentBlockSchema } from '../domain/delete.schema';
import { deleteDocumentBlockService } from './delete.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const deleteDocumentBlockController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  
  const { document_id, block_id } = DeleteDocumentBlockSchema.parse(req.params);

  await deleteDocumentBlockService(document_id, workspace.id, block_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_BLOCKS_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
};
