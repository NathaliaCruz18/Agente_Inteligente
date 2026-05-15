export const BILLING_INTERVAL = {
  MONTH: 'month',
  YEAR: 'year',
} as const;

export type BillingInterval =
  (typeof BILLING_INTERVAL)[keyof typeof BILLING_INTERVAL];

export const PLAN_CODE = {
  BASIC: 'basic',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
  CORPORATE: 'corporate',
} as const;

export type PlanCode = (typeof PLAN_CODE)[keyof typeof PLAN_CODE];

export interface PlanPriceSeedInput {
  currency: string;
  amount: number;
  interval: BillingInterval;
  provider_price_id: string;
}

export interface PlanSeedInput {
  code: PlanCode;
  name: string;
  description: string;
  max_users: number;
  cases_limit: number;
  storage_limit: bigint;
  credits_limit: number;
  word_addin: boolean;
  provider_product_id: string;
  prices: PlanPriceSeedInput[];
}