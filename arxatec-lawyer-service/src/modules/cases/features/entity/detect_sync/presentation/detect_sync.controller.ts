import type { Request, Response } from 'express';
import { buildHttpResponse } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DetectSyncSchema } from '../domain/detect_sync.schema';
import { detectSyncService } from './detect_sync.service';

export async function detectSyncController(req: Request, res: Response): Promise<Response> {
  const payload = DetectSyncSchema.parse({
    ...req.body,
    case_id: req.params.case_id,
  });

  await detectSyncService(payload);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASE_ENTITY_MESSAGES.CASE_ENTITY_DETECT_SYNC_SUCCESSFULLY,
        req.path,
      ),
    );
}
