import { Request, Response } from 'express';
import { HttpStatusCodes, NOTIFICATION_MESSAGES } from '../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { createService } from './create.service';
import { CreateSchema } from '../domain/create.schema';

export async function createController(req: Request, res: Response): Promise<Response> {
  const body = CreateSchema.parse(req.body);
  await getAuthenticatedUser(req);
  await createService(body);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        NOTIFICATION_MESSAGES.NOTIFICATION_CREATED_SUCCESSFULLY,
        req.path,
      ),
    );
}
