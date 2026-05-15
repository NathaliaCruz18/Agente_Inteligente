import { billing_interval, plan_code } from '../../../generated/client';
import {
    BILLING_INTERVAL,
    PLAN_CODE,
    type BillingInterval,
    type PlanCode,
} from '../../../types';

const PLAN_CODE_TO_PRISMA = {
    [PLAN_CODE.BASIC]: plan_code.basic,
    [PLAN_CODE.PROFESSIONAL]: plan_code.professional,
    [PLAN_CODE.ENTERPRISE]: plan_code.enterprise,
    [PLAN_CODE.CORPORATE]: plan_code.corporate,
} as const satisfies Record<PlanCode, plan_code>;

const PRISMA_TO_PLAN_CODE = {
    [plan_code.basic]: PLAN_CODE.BASIC,
    [plan_code.professional]: PLAN_CODE.PROFESSIONAL,
    [plan_code.enterprise]: PLAN_CODE.ENTERPRISE,
    [plan_code.corporate]: PLAN_CODE.CORPORATE,
} as const satisfies Record<plan_code, PlanCode>;

const BILLING_INTERVAL_TO_PRISMA = {
    [BILLING_INTERVAL.MONTH]: billing_interval.month,
    [BILLING_INTERVAL.YEAR]: billing_interval.year,
} as const satisfies Record<BillingInterval, billing_interval>;

const PRISMA_TO_BILLING_INTERVAL = {
    [billing_interval.month]: BILLING_INTERVAL.MONTH,
    [billing_interval.year]: BILLING_INTERVAL.YEAR,
} as const satisfies Record<billing_interval, BillingInterval>;

export const toPrismaPlanCode = (value: PlanCode): plan_code =>
    PLAN_CODE_TO_PRISMA[value];

export const fromPrismaPlanCode = (value: plan_code): PlanCode =>
    PRISMA_TO_PLAN_CODE[value];

export const toPrismaBillingInterval = (
    value: BillingInterval,
): billing_interval => BILLING_INTERVAL_TO_PRISMA[value];

export const fromPrismaBillingInterval = (
    value: billing_interval,
): BillingInterval => PRISMA_TO_BILLING_INTERVAL[value];