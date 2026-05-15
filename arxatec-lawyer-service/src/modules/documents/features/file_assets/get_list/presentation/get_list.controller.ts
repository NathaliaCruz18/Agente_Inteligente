import { Request, Response, NextFunction } from 'express';
import { getFileVersionsService } from './get_list.service';
import { AuthenticatedRequest } from '../../../../../../types';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';

export const getFileVersionsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspace = (req as unknown as AuthenticatedRequest).workspace!;
    const { file_id } = req.params;

    const versions = await getFileVersionsService(file_id as string, workspace.id);

    return res
      .status(HttpStatusCodes.OK.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.OK.code,
          'Versiones obtenidas correctamente',
          req.path,
          versions,
        ),
      );
  } catch (error) {
    next(error);
  }
};
