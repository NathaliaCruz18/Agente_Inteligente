import prisma from '../../../config/prisma_client';
import { HttpStatusCodes, PLAN_CAPACITY_CODES, PLANS_MIDDLEWARE_MESSAGES } from '../../../constants';
import { AppError } from '../../../utils';
import { resolveWorkspacePlanContext } from '../workspace_plan';

interface AssertAiCreditsLimitInput {
    creditsUsed: number;
    creditsLimit: number;
}

export function assertAiCreditsLimit({
    creditsUsed,
    creditsLimit,
}: AssertAiCreditsLimitInput): void {
    if (creditsLimit < 0) return;

    if (creditsUsed >= creditsLimit) {
        throw new AppError(
            PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
            HttpStatusCodes.FORBIDDEN.code,
            { code: PLAN_CAPACITY_CODES.WORKSPACE_AI_CREDITS_LIMIT },
        );
    }
}

export async function assertWorkspaceAiCreditsAvailable(
    workspaceId: string,
): Promise<void> {
    const planContext = await resolveWorkspacePlanContext(workspaceId);

    if (!planContext) {
        throw new AppError(
            PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
            HttpStatusCodes.FORBIDDEN.code,
        );
    }

    if (planContext.credits_limit < 0) return;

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
        creditsLimit: planContext.credits_limit,
    });
}