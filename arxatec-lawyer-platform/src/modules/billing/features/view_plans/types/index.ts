export type FeatureValue = boolean | string | number;

export interface Feature {
  name: string;
  category: string;
  freeTrial: FeatureValue;
  businessPlan: FeatureValue;
  enterprisePlan: FeatureValue;
  corporatePlan: FeatureValue;
}

export interface Plan {
  id: string;
  planId: string;
  providerProductId?: string;
  name: string;
  description: string;
  priceMonthly: string | number;
  priceYearly: string | number;
  priceMonthlyId?: string;
  priceYearlyId?: string;
  providerPriceMonthlyId?: string;
  providerPriceYearlyId?: string;
  yearlyDiscountPercentage?: number;
  buttonText: string;
}

export const PRICING_PERIODS = {
  MONTHLY: "monthly",
  YEARLY: "yearly",
} as const;

export type PricingPeriod =
  (typeof PRICING_PERIODS)[keyof typeof PRICING_PERIODS];

export const PLAN_CODES = {
  BASIC: "basic",
  PROFESSIONAL: "professional",
  ENTERPRISE: "enterprise",
  CORPORATE: "corporate",
} as const;

export interface BuyPlanCheckout {
  session_id: string;
  checkout_url: string;
}
