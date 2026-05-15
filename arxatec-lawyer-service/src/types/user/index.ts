import type { Request } from 'express';
import type { PlanCode } from '../plan';
import type { WorkspaceRole, SubscriptionStatus } from '../workspaces';

export const THEME = {
  DARK: 'dark',
  LIGHT: 'light',
  SYSTEM: 'system',
} as const;

export type Theme = (typeof THEME)[keyof typeof THEME];

export const ACTOR_TYPE = {
  CLIENT: 'client',
  LAWYER: 'lawyer',
  ASSISTANT: 'assistant',
} as const;

export const USER_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  PENDING: 'pending',
} as const;

export const USER_GENDER = {
  MALE: 'male',
  FEMALE: 'female',
  UNSPECIFIED: 'unspecified',
} as const;

export const CLIENT_ORIGIN = {
  INTERNAL: 'internal',
  EXTERNAL: 'external',
} as const;

export type UserGender = (typeof USER_GENDER)[keyof typeof USER_GENDER];
export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];
export type ActorType = (typeof ACTOR_TYPE)[keyof typeof ACTOR_TYPE];
export type ClientOrigin =
  | typeof CLIENT_ORIGIN.INTERNAL
  | typeof CLIENT_ORIGIN.EXTERNAL;

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  status: UserStatus;
  creation_timestamp?: Date;
  profile_image?: string;
  onboarding_completed?: boolean;
  has_seen_demo?: boolean;
}

export interface AuthUser {
  id: string;
  name?: string;
  email?: string;
}

export interface RequestUser {
  id?: string;
  email?: string;
}

export interface RequestWorkspace {
  id: string;
  name: string;
  role: WorkspaceRole;
}

export type PlanSnapshot = {
  id: string;
  code: PlanCode;
  name: string;
  active: boolean;

  max_users: number;
  cases_limit: number;
  storage_limit: bigint;
  credits_limit: number;

  word_addin: boolean;

  provider_product_id: string | null;

  subscription_status: SubscriptionStatus;
  current_period_end: Date | null;
  cancel_at_period_end: boolean;
};

export interface AuthenticatedRequest extends Request {
  user?: { id: string; email: string };
  workspace?: { id: string; name: string; role: WorkspaceRole };
  plan?: PlanSnapshot;
}

export const COUNTRY = {
  AR: 'AR',
  BO: 'BO',
  BR: 'BR',
  CL: 'CL',
  CO: 'CO',
  CR: 'CR',
  CU: 'CU',
  DO: 'DO',
  EC: 'EC',
  SV: 'SV',
  GT: 'GT',
  HN: 'HN',
  MX: 'MX',
  NI: 'NI',
  PA: 'PA',
  PY: 'PY',
  PE: 'PE',
  PR: 'PR',
  UY: 'UY',
  VE: 'VE',
} as const;

export type Country = (typeof COUNTRY)[keyof typeof COUNTRY];

export const USER_GENDER_LABEL: Record<UserGender, string> = {
  [USER_GENDER.MALE]: 'Masculino',
  [USER_GENDER.FEMALE]: 'Femenino',
  [USER_GENDER.UNSPECIFIED]: 'Otro',
};