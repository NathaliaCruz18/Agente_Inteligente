import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { InitialCreateDocumentSchema } from '../domain/initial_create.schema';
import { initialCreateDocumentService } from './initial_create.service';
import { ModuleFiles } from '../../../../../../types';

export const initialCreateDocumentController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const { name, module, folder_id } = InitialCreateDocumentSchema.parse(req.body);

  const documentFile = await initialCreateDocumentService(
    workspace.id,
    name,
    module as ModuleFiles,
    folder_id,
  );

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        DOCUMENTS_FOLDERS_MESSAGES.FILE_UPLOAD_SUCCESSFULLY,
        req.path,
        documentFile,
      ),
    );
};
