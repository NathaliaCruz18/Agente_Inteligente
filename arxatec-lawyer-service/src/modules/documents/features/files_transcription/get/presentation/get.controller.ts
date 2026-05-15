import type { Request, Response, NextFunction } from 'express';
import { getService } from './get.service';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';

export const getController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { file_id } = req.params;
    const transcription = await getService(file_id as string);

    return res
      .status(HttpStatusCodes.OK.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.OK.code,
          'Transcription retrieved successfully',
          req.path,
          transcription,
        ),
      );
  } catch (error) {
    next(error);
  }
};
