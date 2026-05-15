import { Request, Response } from 'express';
import { verifyLicenseService } from './verify_license.service';
import { HttpStatusCodes } from '../../../../../../constants/http_status_codes';
import { buildHttpResponse } from '../../../../../../utils/build_http_response';
import { getAuthenticatedUser } from '../../../../../../utils';
import { LAWYER_MESSAGES } from '../../../../../../constants';

export async function verifyLicenseController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const result = await verifyLicenseService(user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        LAWYER_MESSAGES.LAWYER_LICENSE_VERIFIED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
