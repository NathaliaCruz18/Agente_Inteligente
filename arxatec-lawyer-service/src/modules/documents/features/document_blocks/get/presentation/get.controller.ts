import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetDocumentBlocksSchema } from '../domain/get.schema';
import { getDocumentBlocksService } from './get.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const getDocumentBlocksController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { document_id } = GetDocumentBlocksSchema.parse(req.params);

  const documentBlocks = await getDocumentBlocksService(document_id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_BLOCKS_GET_SUCCESSFULLY,
        req.path,
        documentBlocks,
      ),
    );
};
