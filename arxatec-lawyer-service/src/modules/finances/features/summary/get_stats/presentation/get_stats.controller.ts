import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { FINANCES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getStatsService } from './get_stats.service';
import { GetStatsSchema } from '../domain/get_stats.schema';

export async function getStatsController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const query = GetStatsSchema.parse(req.query);
  const result = await getStatsService(query, workspace.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        FINANCES_MESSAGES.STATS_RETRIEVED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
