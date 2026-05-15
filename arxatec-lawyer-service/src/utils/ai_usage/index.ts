import prisma from '../../config/prisma_client';
import { logger } from '../../config/logger/index';
import { HttpStatusCodes, PLAN_CAPACITY_CODES } from '../../constants';
import { PLANS_MIDDLEWARE_MESSAGES } from '../../constants/messages/middlewares/plans';
import { Prisma } from '../../generated/client';
import { toPrismaAiAction, toPrismaAiProvider } from '../../infrastructure/mappers';
import type { RecordAiUsageInput } from '../../types/ai_pricing';
import { AppError } from '../';
import { calculateUsageCost, findModelPricing } from '../ai_pricing';

export type RecordAiUsageResult = {
  year: number;
  month: number;
  total_tokens: number;
  credits_cost: number;
  usd_cost: number;
};

interface RecordAiUsageOptions {
  enforceLimit?: boolean;
}

const MAX_TRANSACTION_RETRIES = 3;

function isLimitedPlan(creditsLimit: number): boolean {
  return creditsLimit >= 0;
}

function isPrismaKnownRequestError(error: unknown): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

function isSerializableTransactionConflict(error: unknown): boolean {
  return isPrismaKnownRequestError(error) && error.code === 'P2034';
}

function toRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

function isIdempotencyUniqueConstraintError(error: unknown): boolean {
  if (!isPrismaKnownRequestError(error) || error.code !== 'P2002') {
    return false;
  }

  const meta = toRecord(error.meta);
  const target = meta?.target;

  if (Array.isArray(target)) {
    return target.includes('idempotency_key');
  }

  return typeof target === 'string' && target.includes('idempotency_key');
}

async function findExistingUsageByIdempotencyKey(
  idempotencyKey: string,
): Promise<RecordAiUsageResult | null> {
  const existingUsage = await prisma.workspace_token_usage_detail.findUnique({
    where: {
      idempotency_key: idempotencyKey,
    },
    select: {
      year: true,
      month: true,
      total_tokens: true,
      credits_cost: true,
      usd_cost: true,
    },
  });

  if (!existingUsage) return null;

  return {
    year: existingUsage.year,
    month: existingUsage.month,
    total_tokens: existingUsage.total_tokens,
    credits_cost: Number(existingUsage.credits_cost),
    usd_cost: Number(existingUsage.usd_cost),
  };
}

function logCalculatedAiUsage(params: {
  input: RecordAiUsageInput;
  year: number;
  month: number;
  inputUsdPerMillionTokens: number;
  outputUsdPerMillionTokens: number;
  cost: RecordAiUsageResult;
  enforceLimit: boolean;
}): void {
  const {
    input,
    year,
    month,
    inputUsdPerMillionTokens,
    outputUsdPerMillionTokens,
    cost,
    enforceLimit,
  } = params;

  logger.debug(
    {
      workspace_id: input.workspace_id,
      user_id: input.user_id ?? null,
      year,
      month,
      action: input.action,
      provider: input.provider,
      model: input.model,
      input_tokens: input.input_tokens,
      output_tokens: input.output_tokens,
      total_tokens: input.total_tokens,
      input_usd_per_1m_tokens: inputUsdPerMillionTokens,
      output_usd_per_1m_tokens: outputUsdPerMillionTokens,
      usd_cost: cost.usd_cost,
      credits_cost: cost.credits_cost,
      credits_limit: input.credits_limit,
      enforce_limit: enforceLimit,
      reference_id: input.reference_id ?? null,
      idempotency_key: input.idempotency_key ?? null,
    },
    'Costo de uso de IA calculado.',
  );
}

function logRecordedAiUsage(params: {
  input: RecordAiUsageInput;
  result: RecordAiUsageResult;
}): void {
  const { input, result } = params;

  logger.info(
    {
      workspace_id: input.workspace_id,
      user_id: input.user_id ?? null,
      year: result.year,
      month: result.month,
      action: input.action,
      provider: input.provider,
      model: input.model,
      total_tokens: result.total_tokens,
      credits_cost: result.credits_cost,
      usd_cost: result.usd_cost,
      reference_id: input.reference_id ?? null,
      idempotency_key: input.idempotency_key ?? null,
    },
    'Uso de IA registrado correctamente.',
  );
}

function logExistingAiUsage(params: {
  input: RecordAiUsageInput;
  result: RecordAiUsageResult;
}): void {
  const { input, result } = params;

  logger.info(
    {
      workspace_id: input.workspace_id,
      user_id: input.user_id ?? null,
      year: result.year,
      month: result.month,
      action: input.action,
      provider: input.provider,
      model: input.model,
      total_tokens: result.total_tokens,
      credits_cost: result.credits_cost,
      usd_cost: result.usd_cost,
      reference_id: input.reference_id ?? null,
      idempotency_key: input.idempotency_key ?? null,
    },
    'Uso de IA ya existía por idempotencia; no se volvió a cobrar.',
  );
}

export async function recordAiUsage(
  input: RecordAiUsageInput,
  options: RecordAiUsageOptions = {},
): Promise<RecordAiUsageResult> {
  const { enforceLimit = true } = options;

  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;

  const pricing = findModelPricing(input.provider, input.model);

  const cost = calculateUsageCost({
    provider: input.provider,
    model: input.model,
    input_tokens: input.input_tokens,
    output_tokens: input.output_tokens,
    total_tokens: input.total_tokens,
  });

  const calculatedResult: RecordAiUsageResult = {
    year,
    month,
    total_tokens: cost.total_tokens,
    credits_cost: cost.credits_cost,
    usd_cost: cost.usd_cost,
  };

  logCalculatedAiUsage({
    input,
    year,
    month,
    inputUsdPerMillionTokens: pricing.input_usd_per_1m_tokens,
    outputUsdPerMillionTokens: pricing.output_usd_per_1m_tokens,
    cost: calculatedResult,
    enforceLimit,
  });

  const prismaAction = toPrismaAiAction(input.action);
  const prismaProvider = toPrismaAiProvider(input.provider);

  for (let attempt = 1; attempt <= MAX_TRANSACTION_RETRIES; attempt += 1) {
    try {
      const result = await prisma.$transaction(
        async (tx): Promise<RecordAiUsageResult> => {
          if (input.idempotency_key) {
            const existingUsage = await tx.workspace_token_usage_detail.findUnique({
              where: {
                idempotency_key: input.idempotency_key,
              },
              select: {
                year: true,
                month: true,
                total_tokens: true,
                credits_cost: true,
                usd_cost: true,
              },
            });

            if (existingUsage) {
              const existingResult: RecordAiUsageResult = {
                year: existingUsage.year,
                month: existingUsage.month,
                total_tokens: existingUsage.total_tokens,
                credits_cost: Number(existingUsage.credits_cost),
                usd_cost: Number(existingUsage.usd_cost),
              };

              logExistingAiUsage({
                input,
                result: existingResult,
              });

              return existingResult;
            }
          }

          const current = await tx.workspace_token_usage.findUnique({
            where: {
              workspace_id_year_month: {
                workspace_id: input.workspace_id,
                year,
                month,
              },
            },
            select: {
              credits_used: true,
            },
          });

          const usedCredits = Number(current?.credits_used ?? 0);
          const nextCreditsUsed = usedCredits + cost.credits_cost;

          if (
            enforceLimit &&
            isLimitedPlan(input.credits_limit) &&
            nextCreditsUsed > input.credits_limit
          ) {
            logger.warn(
              {
                workspace_id: input.workspace_id,
                user_id: input.user_id ?? null,
                year,
                month,
                action: input.action,
                provider: input.provider,
                model: input.model,
                credits_used: usedCredits,
                credits_to_add: cost.credits_cost,
                next_credits_used: nextCreditsUsed,
                credits_limit: input.credits_limit,
                reference_id: input.reference_id ?? null,
                idempotency_key: input.idempotency_key ?? null,
              },
              'Límite de créditos de IA alcanzado.',
            );

            throw new AppError(
              PLANS_MIDDLEWARE_MESSAGES.AI_CREDITS_LIMIT_REACHED_ERROR,
              HttpStatusCodes.FORBIDDEN.code,
              { code: PLAN_CAPACITY_CODES.WORKSPACE_AI_CREDITS_LIMIT },
            );
          }

          await tx.workspace_token_usage_detail.create({
            data: {
              idempotency_key: input.idempotency_key ?? null,
              workspace_id: input.workspace_id,
              user_id: input.user_id ?? null,
              year,
              month,
              action: prismaAction,
              provider: prismaProvider,
              model: input.model,
              input_tokens: cost.input_tokens,
              output_tokens: cost.output_tokens,
              total_tokens: cost.total_tokens,
              credits_cost: cost.credits_cost,
              usd_cost: cost.usd_cost,
              reference_id: input.reference_id ?? null,
            },
          });

          await tx.workspace_token_usage.upsert({
            where: {
              workspace_id_year_month: {
                workspace_id: input.workspace_id,
                year,
                month,
              },
            },
            create: {
              workspace_id: input.workspace_id,
              year,
              month,
              tokens_used: cost.total_tokens,
              credits_used: cost.credits_cost,
              usd_cost: cost.usd_cost,
            },
            update: {
              tokens_used: {
                increment: cost.total_tokens,
              },
              credits_used: {
                increment: cost.credits_cost,
              },
              usd_cost: {
                increment: cost.usd_cost,
              },
            },
          });

          return calculatedResult;
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        },
      );

      logRecordedAiUsage({
        input,
        result,
      });

      return result;
    } catch (error) {
      if (input.idempotency_key && isIdempotencyUniqueConstraintError(error)) {
        const existingUsage = await findExistingUsageByIdempotencyKey(input.idempotency_key);

        if (existingUsage) {
          logger.info(
            {
              workspace_id: input.workspace_id,
              user_id: input.user_id ?? null,
              action: input.action,
              provider: input.provider,
              model: input.model,
              reference_id: input.reference_id ?? null,
              idempotency_key: input.idempotency_key,
            },
            'Colisión de idempotencia detectada; se usará el registro existente.',
          );

          return existingUsage;
        }
      }

      if (isSerializableTransactionConflict(error) && attempt < MAX_TRANSACTION_RETRIES) {
        logger.warn(
          {
            workspace_id: input.workspace_id,
            user_id: input.user_id ?? null,
            action: input.action,
            provider: input.provider,
            model: input.model,
            attempt,
            max_attempts: MAX_TRANSACTION_RETRIES,
            reference_id: input.reference_id ?? null,
            idempotency_key: input.idempotency_key ?? null,
          },
          'Conflicto serializable al registrar uso de IA; se reintentará la transacción.',
        );

        continue;
      }

      throw error;
    }
  }

  throw new Error('No se pudo registrar el uso de IA después de reintentar la transacción.');
}
