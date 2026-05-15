import type { Prisma } from '../../../../generated/client';

export type PrismaKnownRequestError = Prisma.PrismaClientKnownRequestError;
export type PrismaValidationError = Prisma.PrismaClientValidationError;
export type PrismaUnknownRequestError = Prisma.PrismaClientUnknownRequestError;

export type PrismaClientError =
    | PrismaKnownRequestError
    | PrismaValidationError
    | PrismaUnknownRequestError;

export interface ValidationErrorDetails {
    path: string;
    code: string;
    message: string;
}

export interface DatabaseErrorMeta {
    details?: string;
    [key: string]: unknown;
}