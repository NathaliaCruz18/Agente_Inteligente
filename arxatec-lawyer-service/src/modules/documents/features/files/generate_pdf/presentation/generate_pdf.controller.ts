import type { Request, Response, NextFunction } from 'express';
import { generatePdfService } from './generate_pdf.service';
import { buildHttpResponse, getUser, getWorkspaceAccess } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';

export const generatePdfController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: workspaceId } = await getWorkspaceAccess(req);
    const { html, name, folder_id, module } = req.body;
    const { id: userId } = getUser(req);

    const result = await generatePdfService(html, name, userId, workspaceId, folder_id, module);

    return res
      .status(HttpStatusCodes.CREATED.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.CREATED.code,
          'PDF generated successfully',
          req.path,
          result,
        ),
      );
  } catch (error) {
    next(error);
  }
};
