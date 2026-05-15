// @ts-ignore
import type { Express } from 'express';
import { Request, Response } from 'express';
import { UpdateSchema } from '../domain/update.schema';
import { updateService } from './update.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';

export async function updateController(req: Request, res: Response): Promise<Response> {
  const updateRequest = UpdateSchema.parse(req.body);
  const authUser = await getAuthenticatedUser(req);
  const profileImage = req.file as Express.Multer.File | undefined;
  await updateService(updateRequest, authUser, profileImage);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(HttpStatusCodes.OK.code, USER_MESSAGES.USER_UPDATED_SUCCESSFULLY, req.path),
    );
}
