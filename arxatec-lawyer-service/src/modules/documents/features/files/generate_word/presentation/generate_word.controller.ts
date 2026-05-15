import type { Request, Response, NextFunction } from 'express';
import { generateWordService } from './generate_word.service';
import { buildHttpResponse, getUser, getWorkspaceAccess } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';

export const generateWordController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: workspaceId } = await getWorkspaceAccess(req);
    const { html, name, folder_id, module } = req.body;
    const { id: userId } = getUser(req);

    const result = await generateWordService(html, name, userId, workspaceId, folder_id, module);

    return res
      .status(HttpStatusCodes.CREATED.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.CREATED.code,
          'Word document generated successfully',
          req.path,
          result,
        ),
      );
  } catch (error) {
    next(error);
  }
};
