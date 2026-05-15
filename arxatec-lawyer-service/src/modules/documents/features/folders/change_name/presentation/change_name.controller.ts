import { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ChangeNameSchema } from '../domain/change_name.schema';
import { changeNameService } from './change_name.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export const changeNameController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id: folderId, name } = ChangeNameSchema.parse({
    id: req.params.id,
    name: req.body.name,
  });

  await changeNameService(folderId, name, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.FOLDER_NAME_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
};
