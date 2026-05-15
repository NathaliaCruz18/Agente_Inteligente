import { gender } from '../../../generated/client';
import { USER_GENDER, type UserGender } from '../../../types';

const USER_GENDER_TO_PRISMA = {
    [USER_GENDER.MALE]: 'male',
    [USER_GENDER.FEMALE]: 'female',
    [USER_GENDER.UNSPECIFIED]: 'unspecified',
} as const satisfies Record<UserGender, gender>;

const PRISMA_TO_USER_GENDER = {
    male: USER_GENDER.MALE,
    female: USER_GENDER.FEMALE,
    unspecified: USER_GENDER.UNSPECIFIED,
} as const satisfies Record<gender, UserGender>;

export const toPrismaGender = (value: UserGender): gender =>
    USER_GENDER_TO_PRISMA[value];

export const fromPrismaGender = (value: gender): UserGender =>
    PRISMA_TO_USER_GENDER[value];