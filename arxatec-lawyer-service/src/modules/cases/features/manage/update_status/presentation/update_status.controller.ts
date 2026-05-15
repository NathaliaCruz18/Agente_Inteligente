import { Request, Response } from 'express';
import { HttpStatusCodes } from '../../../../../../constants/http_status_codes';
import { buildHttpResponse } from '../../../../../../utils/build_http_response';
import { getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { UpdateStatusParamsSchema, UpdateStatusSchema } from '../domain/update_status.schema';
import { updateStatusService } from './update_status.service';
import { CASES_MANAGE_MESSAGES } from '../../../../../../constants';

export async function updateStatusController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const { id } = UpdateStatusParamsSchema.parse({ id: String(req.params.id) });
  const request = UpdateStatusSchema.parse(req.body);
  await updateStatusService(id, request, user.id, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASES_MANAGE_MESSAGES.CASE_UPDATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
