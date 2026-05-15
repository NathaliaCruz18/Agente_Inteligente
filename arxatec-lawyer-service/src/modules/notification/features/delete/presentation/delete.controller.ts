import { Request, Response } from 'express';
import { HttpStatusCodes, NOTIFICATION_MESSAGES } from '../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { DeleteSchema } from '../domain/delete.schema';
import { deleteService } from './delete.service';

export async function deleteController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const { id } = DeleteSchema.parse(req.params);
  await deleteService(id, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        NOTIFICATION_MESSAGES.NOTIFICATION_DELETED_SUCCESSFULLY,
        req.path,
      ),
    );
}
