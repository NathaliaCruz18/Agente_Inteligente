import { Request, Response, NextFunction } from 'express';
import { getFileAssetUrlAndRedirectService } from './get.service';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';

export const getFileAssetController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { asset_id } = req.params;

    const signedUrl = await getFileAssetUrlAndRedirectService(asset_id as string);

    return res
      .status(HttpStatusCodes.OK.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.OK.code,
          'URL de versión obtenida correctamente',
          req.path,
          { url: signedUrl },
        ),
      );
  } catch (error) {
    next(error);
  }
};
