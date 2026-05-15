import type { Express } from 'express';
import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  extractTextFromAudio,
  getAuthenticatedUser,
} from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export const speechToTextController = async (req: Request, res: Response) => {
  await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);

  const file = req.file as Express.Multer.File | undefined;

  if (!file) {
    return res
      .status(HttpStatusCodes.BAD_REQUEST.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.BAD_REQUEST.code,
          'El archivo de audio es requerido',
          req.path,
        ),
      );
  }

  // const transcription = await extractTextFromBuffer(file.buffer, file.mimetype);
  const text = await extractTextFromAudio(file.buffer, file.mimetype);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        ASSISTANT_MESSAGES.SPEECH_TO_TEXT_SUCCESSFULLY,
        req.path,
        text,
      ),
    );
};
