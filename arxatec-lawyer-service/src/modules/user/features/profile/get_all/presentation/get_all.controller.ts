import type { Request, Response } from 'express';
import { buildHttpResponse, getUser } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';
import { getAllProfileService } from './get_all.service';

export async function getAllProfileController(req: Request, res: Response) {
  const user = getUser(req);
  const profile = await getAllProfileService(user.id);

  return res.status(HttpStatusCodes.OK.code).json(
    buildHttpResponse(
      HttpStatusCodes.OK.code,
      'Profile retrieved successfully',
      req.path,
      profile
    )
  );
}
