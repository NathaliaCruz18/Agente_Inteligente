import type { Request, Response, NextFunction } from 'express';

import { HttpStatusCodes } from '../../../../../../constants';
import type { AuthenticatedRequest } from '../../../../../../types';
import { AppError, buildHttpResponse } from '../../../../../../utils';
import { deleteFileVersionService } from './delete.service';

export const deleteFileVersionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspace = (req as AuthenticatedRequest).workspace;
    const { asset_id: assetId } = req.params;

    if (!workspace) {
      throw new AppError('Workspace context is required.', HttpStatusCodes.FORBIDDEN.code);
    }

    if (!assetId || Array.isArray(assetId)) {
      throw new AppError('Invalid asset id.', HttpStatusCodes.BAD_REQUEST.code);
    }

    await deleteFileVersionService(assetId, workspace.id);

    return res
      .status(HttpStatusCodes.OK.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.OK.code,
          'Versión eliminada correctamente',
          req.path,
        ),
      );
  } catch (error) {
    next(error);
  }
};