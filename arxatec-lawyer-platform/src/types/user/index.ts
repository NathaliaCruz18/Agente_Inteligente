import { Monitor, Moon, Sun } from "lucide-react";

export const USER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
} as const;

export const USER_GENDER = {
  MALE: "male",
  FEMALE: "female",
  UNSPECIFIED: "unspecified",
} as const;

export interface User {
  id: string;
  name: string;
  email: string;
  creation_timestamp: Date | null;
  profile_image: string | null;
  onboarding_completed: boolean;
  has_seen_demo: boolean;
}

export interface UserResponse {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  birth_date: string | null;
  gender:
    | typeof USER_GENDER.MALE
    | typeof USER_GENDER.FEMALE
    | typeof USER_GENDER.UNSPECIFIED
    | null;
  status: typeof USER_STATUS.ACTIVE | typeof USER_STATUS.INACTIVE;
  creation_timestamp: Date | null;
  profile_image: string | null;
  onboarding_completed: boolean;
  has_seen_demo: boolean;
}

export const Theme = {
  DARK: "dark",
  LIGHT: "light",
  SYSTEM: "system",
} as const;

export type Theme = (typeof Theme)[keyof typeof Theme];

export const ThemeLabel = {
  [Theme.DARK]: "Oscuro",
  [Theme.LIGHT]: "Claro",
  [Theme.SYSTEM]: "Sistema",
} as const;

export const ThemeIcon = {
  [Theme.DARK]: Moon,
  [Theme.LIGHT]: Sun,
  [Theme.SYSTEM]: Monitor,
} as const;

export const Country = {
  AR: "AR",
  BO: "BO",
  BR: "BR",
  CL: "CL",
  CO: "CO",
  CR: "CR",
  CU: "CU",
  DO: "DO",
  EC: "EC",
  SV: "SV",
  GT: "GT",
  HN: "HN",
  MX: "MX",
  NI: "NI",
  PA: "PA",
  PY: "PY",
  PE: "PE",
  PR: "PR",
  UY: "UY",
  VE: "VE",
} as const;

export type Country = (typeof Country)[keyof typeof Country];

export const CountryLabel = {
  [Country.AR]: "🇦🇷 Argentina",
  [Country.BO]: "🇧🇴 Bolivia",
  [Country.BR]: "🇧🇷 Brasil",
  [Country.CL]: "🇨🇱 Chile",
  [Country.CO]: "🇨🇴 Colombia",
  [Country.CR]: "🇨🇷 Costa Rica",
  [Country.CU]: "🇨🇺 Cuba",
  [Country.DO]: "🇩🇴 República Dominicana",
  [Country.EC]: "🇪🇨 Ecuador",
  [Country.SV]: "🇸🇻 El Salvador",
  [Country.GT]: "🇬🇹 Guatemala",
  [Country.HN]: "🇭🇳 Honduras",
  [Country.MX]: "🇲🇽 México",
  [Country.NI]: "🇳🇮 Nicaragua",
  [Country.PA]: "🇵🇦 Panamá",
  [Country.PY]: "🇵🇾 Paraguay",
  [Country.PE]: "🇵🇪 Perú",
  [Country.PR]: "🇵🇷 Puerto Rico",
  [Country.UY]: "🇺🇾 Uruguay",
  [Country.VE]: "🇻🇪 Venezuela",
};
