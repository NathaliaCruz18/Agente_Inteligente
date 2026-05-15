import { Request, Response } from 'express';
import { markDemoSeenService } from './mark_demo_seen.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';

export async function markDemoSeenController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  await markDemoSeenService(user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        USER_MESSAGES.USER_DEMO_SEEN_SUCCESSFULLY,
        req.path,
      ),
    );
}
