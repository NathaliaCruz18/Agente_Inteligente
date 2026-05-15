import { HttpStatusCodes, PLANS_MIDDLEWARE_MESSAGES } from '../../../../../constants';
import { AppError } from '../../../../../utils';
import { recordAiUsage } from '../../../../../utils/ai_usage';
import { resolveWorkspacePlanContext } from '../../../../../utils/plan_policy';
import type { AssistantBillableUsage } from '../../types';

interface RecordFileProcessingAiUsageParams {
  workspaceId: string;
  userId: string;
  fileId: string;
  fileKey: string;
  usage: AssistantBillableUsage[];
}

function buildUsageAggregationKey(usage: AssistantBillableUsage): string {
  return `${usage.action}:${usage.provider}:${usage.model}`;
}

function buildFileProcessingUsageIdempotencyKey(params: {
  fileId: string;
  fileKey: string;
  usage: AssistantBillableUsage;
}): string {
  const { fileId, fileKey, usage } = params;

  return ['file', fileId, 'key', fileKey, 'ai', usage.action, usage.provider, usage.model].join(
    ':',
  );
}

function aggregateUsageItems(usage: AssistantBillableUsage[]): AssistantBillableUsage[] {
  const groupedUsage = new Map<string, AssistantBillableUsage>();

  for (const item of usage) {
    const key = buildUsageAggregationKey(item);
    const existingItem = groupedUsage.get(key);

    if (!existingItem) {
      groupedUsage.set(key, { ...item });
      continue;
    }

    groupedUsage.set(key, {
      ...existingItem,
      input_tokens: existingItem.input_tokens + item.input_tokens,
      output_tokens: existingItem.output_tokens + item.output_tokens,
      total_tokens: existingItem.total_tokens + item.total_tokens,
    });
  }

  return Array.from(groupedUsage.values());
}

export async function recordFileProcessingAiUsage({
  workspaceId,
  userId,
  fileId,
  fileKey,
  usage,
}: RecordFileProcessingAiUsageParams): Promise<void> {
  if (usage.length === 0) return;

  const planContext = await resolveWorkspacePlanContext(workspaceId);

  if (!planContext) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const aggregatedUsage = aggregateUsageItems(usage);

  for (const item of aggregatedUsage) {
    await recordAiUsage({
      workspace_id: workspaceId,
      user_id: userId,
      credits_limit: planContext.credits_limit,
      action: item.action,
      provider: item.provider,
      model: item.model,
      input_tokens: item.input_tokens,
      output_tokens: item.output_tokens,
      total_tokens: item.total_tokens,
      reference_id: fileId,
      idempotency_key: buildFileProcessingUsageIdempotencyKey({
        fileId,
        fileKey,
        usage: item,
      }),
    });
  }
}
