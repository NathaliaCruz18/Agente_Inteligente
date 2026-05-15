import { Request, Response } from 'express';
import { onboardingUpdateService } from './onboarding_update.service';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes, LAWYER_MESSAGES } from '../../../../../../constants';
import { OnboardingUpdateSchema } from '../domain/onboarding_update.schema';
import { getAuthenticatedUser } from '../../../../../../utils';

export async function onboardingUpdateController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const request = OnboardingUpdateSchema.parse(req.body);
  await onboardingUpdateService(user.id, request, req.file);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        LAWYER_MESSAGES.LAWYER_ONBOARDING_UPDATE_SUCCESSFULLY,
        req.path,
      ),
    );
}
