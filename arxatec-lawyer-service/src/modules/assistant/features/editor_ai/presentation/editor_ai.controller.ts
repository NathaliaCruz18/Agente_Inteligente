import type { Response, Request } from 'express';
import { EditorAiSchema } from '../domain/editor_ai.schema';
import { editorAiService } from '../application/editor_ai.service';
import { HttpStatusCodes } from '../../../../../constants';
import { getUser } from '../../../../../utils';

export async function editorAiController(req: Request, res: Response) {
  try {
    const workspaceId = String(req.params['workspace_id'] ?? '');
    const { id: userId } = getUser(req);

    const validation = EditorAiSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(HttpStatusCodes.BAD_REQUEST.code).json({
        errors: validation.error.errors,
      });
      return;
    }

    await editorAiService(validation.data, userId, workspaceId, res);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Error interno en el controlador de Editor AI';
    if (!res.headersSent) {
      res.status(500).send(message);
    }
  }
}
