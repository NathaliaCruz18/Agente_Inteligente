import { Request, Response } from 'express';
import { HttpStatusCodes } from '../../../../../../constants';
import { meService } from './me.service';
import { buildHttpResponse } from '../../../../../../utils';

export async function meController(req: Request, res: Response) {
  const userId = (req as Request & { user: { id: string } }).user.id;
  const token = req.cookies.auth_token;

  const user = await meService(userId!);

  return res.status(HttpStatusCodes.OK.code).json(
    buildHttpResponse(HttpStatusCodes.OK.code, 'Perfil obtenido correctamente', req.path, {
      user,
      token,
    }),
  );
}
