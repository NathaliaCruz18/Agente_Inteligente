import { Request, Response } from 'express';
import { GetCaseEventsSchema } from '../domain/get_case_events.schema';
import { getCaseEventsService } from './get_case_events.service';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';

export async function getCaseEventsController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = GetCaseEventsSchema.parse(req.params);
  const result = await getCaseEventsService(request, workspace.id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CALENDAR_MESSAGES.EVENT_GET_LIST_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
