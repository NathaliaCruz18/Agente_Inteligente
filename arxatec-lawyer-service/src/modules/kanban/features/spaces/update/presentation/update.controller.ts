import { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_SPACES_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { UpdateSchema, UpdateSchemaParams } from '../domain/update.schema';
import { updateService } from './update.service';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function updateController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = UpdateSchemaParams.parse(req.params);
  const request = UpdateSchema.parse(req.body);
  await updateService(id, request, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_SPACES_MESSAGES.SPACE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
