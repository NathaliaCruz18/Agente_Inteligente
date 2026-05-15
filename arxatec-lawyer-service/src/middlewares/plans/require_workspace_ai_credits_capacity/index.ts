import type { RequestHandler } from 'express';
import prisma from '../../../config/prisma_client';
import { logger } from '../../../config/logger';
import { HttpStatusCodes, PLANS_MIDDLEWARE_MESSAGES } from '../../../constants';
import { AppError, buildHttpResponse } from '../../../utils';
import type { AuthenticatedRequest } from '../../../types';
import { assertAiCreditsLimit } from '../../../utils/plan_policy';

export const requireWorkspaceAiCreditsCapacity: RequestHandler = async (
    req,
    res,
    next,
) => {
    try {
        const authenticatedRequest = req as AuthenticatedRequest;

        const workspaceId = authenticatedRequest.workspace?.id;
        const plan = authenticatedRequest.plan;

        if (!workspaceId || !plan) {
            return res
                .status(HttpStatusCodes.FORBIDDEN.code)
                .json(
                    buildHttpResponse(
                        HttpStatusCodes.FORBIDDEN.code,
                        PLANS_MIDDLEWARE_MESSAGES.PLAN_CONTEXT_REQUIRED_ERROR,
                        req.path,
                    ),
                );
        }

        const creditsLimit = Number(plan.credits_limit);

        if (!Number.isFinite(creditsLimit)) {
            throw new AppError(
                PLANS_MIDDLEWARE_MESSAGES.PLAN_CONTEXT_REQUIRED_ERROR,
                HttpStatusCodes.FORBIDDEN.code,
            );
        }

        if (creditsLimit < 0) {
            return next();
        }

        const now = new Date();
        const year = now.getUTCFullYear();
        const month = now.getUTCMonth() + 1;

        const usage = await prisma.workspace_token_usage.findUnique({
            where: {
                workspace_id_year_month: {
                    workspace_id: workspaceId,
                    year,
                    month,
                },
            },
            select: {
                credits_used: true,
            },
        });

        const creditsUsed = Number(usage?.credits_used ?? 0);

        assertAiCreditsLimit({
            creditsUsed,
            creditsLimit,
        });

        logger.info({
            msg: 'Créditos de IA validados correctamente desde middleware',
            workspace_id: workspaceId,
            credits_used: creditsUsed,
            credits_limit: creditsLimit,
            credits_remaining: creditsLimit - creditsUsed,
        });

        return next();
    } catch (error) {
        logger.error({
            msg: 'Error al validar créditos de IA desde middleware',
            err: error,
        });

        if (error instanceof AppError) {
            return res
                .status(error.statusCode)
                .json(
                    buildHttpResponse(
                        error.statusCode,
                        error.message,
                        req.path,
                    ),
                );
        }

        return res
            .status(HttpStatusCodes.INTERNAL_SERVER_ERROR.code)
            .json(
                buildHttpResponse(
                    HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
                    'No se pudo validar la disponibilidad de créditos de IA.',
                    req.path,
                ),
            );
    }
};