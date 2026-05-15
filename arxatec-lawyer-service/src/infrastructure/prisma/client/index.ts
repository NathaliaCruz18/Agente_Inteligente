import type { Prisma } from '../../../generated/client';

export type PrismaTransactionClient = Prisma.TransactionClient;
export type PrismaInputJsonValue = Prisma.InputJsonValue;
export type PrismaNullableJsonNullValueInput =
    Prisma.NullableJsonNullValueInput;

export type PrismaJsonInput =
    | PrismaInputJsonValue
    | PrismaNullableJsonNullValueInput;