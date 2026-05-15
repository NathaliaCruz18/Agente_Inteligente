import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CreateDocumentBlockSchema } from '../domain/create.schema';
import { createDocumentBlockService } from './create.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const createDocumentBlockController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const { document_id, schema } = CreateDocumentBlockSchema.parse({
    ...req.params,
    schema: req.body,
  });

  const documentBlocks = await createDocumentBlockService(document_id, workspace.id, schema);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_BLOCKS_CREATED_SUCCESSFULLY,
        req.path,
        documentBlocks,
      ),
    );
};
