import type { Request, Response } from 'express';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes, CASE_TIMELINE_MESSAGES } from '../../../../../../constants';
import { DetectSyncTimelineSchema } from '../domain/detect_sync.schema';
import { detectSyncTimelineService } from './detect_sync.service';

export async function detectSyncTimelineController(req: Request, res: Response): Promise<Response> {
  const payload = DetectSyncTimelineSchema.parse({
    ...req.body,
    case_id: req.params.case_id,
  });

  const result = await detectSyncTimelineService(payload);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        CASE_TIMELINE_MESSAGES.TIMELINE_SYNC_OK,
        req.path,
        result,
      ),
    );
}
