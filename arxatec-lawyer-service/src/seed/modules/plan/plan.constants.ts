import type { PlanSeedInput } from '../../../types';

import { BILLING_INTERVAL, PLAN_CODE } from '../../../types';

export const PLANS_SEED: PlanSeedInput[] = [
  {
    code: PLAN_CODE.BASIC,
    name: 'Gratis',
    description: 'Ideal para abogados independientes que inician su práctica digital.',
    max_users: 1,
    cases_limit: 2,
    storage_limit: BigInt(2 * 1024 * 1024), // 2 MiB
    credits_limit: 1,
    word_addin: false,
    provider_product_id: 'prod_free',
    prices: [
      {
        currency: 'PEN',
        amount: 0,
        interval: BILLING_INTERVAL.MONTH,
        provider_price_id: 'price_free_monthly',
      },
    ],
  },
  {
    code: PLAN_CODE.PROFESSIONAL,
    name: 'Profesional',
    description: 'Potencia tu práctica con herramientas avanzadas e IA.',
    max_users: 2,
    cases_limit: 4,
    storage_limit: BigInt(4 * 1024 * 1024), // 4 MiB
    credits_limit: 2,
    word_addin: true,
    provider_product_id: 'prod_U1UytqLwn7hHnn',
    prices: [
      {
        currency: 'PEN',
        amount: 50.0,
        interval: BILLING_INTERVAL.MONTH,
        provider_price_id: 'price_1T3RylGunrypd80FgRW8Vc4Z',
      },
      {
        currency: 'PEN',
        amount: 480.0,
        interval: BILLING_INTERVAL.YEAR,
        provider_price_id: 'price_1TBoqbGunrypd80FmCRyL0wB',
      },
    ],
  },
  {
    code: PLAN_CODE.ENTERPRISE,
    name: 'Despacho',
    description:
      'Para firmas que buscan máxima productividad y soporte prioritario. Incluye IA avanzada aplicada a casos y soporte vía WhatsApp.',
    max_users: 3,
    cases_limit: 8,
    storage_limit: BigInt(8 * 1024 * 1024), // 8 MiB
    credits_limit: 3,
    word_addin: true,
    provider_product_id: 'prod_UA2uKXfeno8tHL',
    prices: [
      {
        currency: 'PEN',
        amount: 350.0,
        interval: BILLING_INTERVAL.MONTH,
        provider_price_id: 'price_1TBioKGunrypd80FRTV2XZph',
      },
      {
        currency: 'PEN',
        amount: 3360.0,
        interval: BILLING_INTERVAL.YEAR,
        provider_price_id: 'price_1TBopqGunrypd80F5tmWCgbj',
      },
    ],
  },
  {
    code: PLAN_CODE.CORPORATE,
    name: 'Corporativo',
    description:
      'Solución a medida para grandes organizaciones. Incluye usuarios ilimitados, almacenamiento personalizado, integraciones a medida, soporte dedicado y onboarding personalizado.',
    max_users: 4,
    cases_limit: 16,
    storage_limit: BigInt(-1), // ilimitado
    credits_limit: 4,
    word_addin: true,
    provider_product_id: 'prod_corporate',
    prices: [],
  },
];
