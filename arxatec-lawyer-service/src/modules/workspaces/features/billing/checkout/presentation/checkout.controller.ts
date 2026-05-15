import type { Request, Response } from 'express';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils';
import { BILLING_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CheckoutSchema } from '../domain/checkout.schema';
import { checkoutService } from './checkout.service';

export async function checkoutController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const payload = CheckoutSchema.parse({
    ...req.body,
  });

  const result = await checkoutService(payload, workspace.id, user.id, user.email ?? '');

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        BILLING_MESSAGES.CHECKOUT_CREATED_SUCCESSFULLY,
        req.path,
        result,
      ),
    );
}
