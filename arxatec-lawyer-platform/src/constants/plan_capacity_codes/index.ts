export const PLAN_CAPACITY_CODES = {
  WORKSPACE_CASES_LIMIT: "WORKSPACE_CASES_LIMIT",
  WORKSPACE_USERS_LIMIT: "WORKSPACE_USERS_LIMIT",
  WORKSPACE_STORAGE_LIMIT: "WORKSPACE_STORAGE_LIMIT",
  WORKSPACE_AI_CREDITS_LIMIT: "WORKSPACE_AI_CREDITS_LIMIT",
} as const;

export type PlanCapacityCode =
  (typeof PLAN_CAPACITY_CODES)[keyof typeof PLAN_CAPACITY_CODES];

export const PLAN_CAPACITY_REASON = {
  CASES: "cases",
  USERS: "users",
  STORAGE: "storage",
  AI_CREDITS: "ai_credits",
} as const;

export type PlanCapacityReason =
  (typeof PLAN_CAPACITY_REASON)[keyof typeof PLAN_CAPACITY_REASON];

const PLAN_CAPACITY_CODE_VALUES = Object.values(
  PLAN_CAPACITY_CODES
) as string[];

export function isPlanCapacityError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const plan_limit_code = (error as { plan_limit_code?: string })
    .plan_limit_code;
  return (
    plan_limit_code !== undefined &&
    PLAN_CAPACITY_CODE_VALUES.includes(plan_limit_code)
  );
}

export function getPlanCapacityReason(
  error: unknown
): PlanCapacityReason | undefined {
  if (!(error instanceof Error)) return undefined;
  const plan_limit_code = (error as { plan_limit_code?: string })
    .plan_limit_code;
  switch (plan_limit_code) {
    case PLAN_CAPACITY_CODES.WORKSPACE_CASES_LIMIT:
      return PLAN_CAPACITY_REASON.CASES;
    case PLAN_CAPACITY_CODES.WORKSPACE_USERS_LIMIT:
      return PLAN_CAPACITY_REASON.USERS;
    case PLAN_CAPACITY_CODES.WORKSPACE_STORAGE_LIMIT:
      return PLAN_CAPACITY_REASON.STORAGE;
    case PLAN_CAPACITY_CODES.WORKSPACE_AI_CREDITS_LIMIT:
      return PLAN_CAPACITY_REASON.AI_CREDITS;
    default:
      return undefined;
  }
}
