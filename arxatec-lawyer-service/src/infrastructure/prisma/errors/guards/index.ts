import { Prisma } from '../../../../generated/client';
import type {
    PrismaKnownRequestError,
    PrismaValidationError,
    PrismaUnknownRequestError,
} from '../types';

export function isPrismaClientKnownRequestError(
    error: unknown,
): error is PrismaKnownRequestError {
    return (
        error instanceof Prisma.PrismaClientKnownRequestError ||
        (error instanceof Error && error.name === 'PrismaClientKnownRequestError')
    );
}

export function isPrismaClientValidationError(
    error: unknown,
): error is PrismaValidationError {
    return (
        error instanceof Prisma.PrismaClientValidationError ||
        (error instanceof Error && error.name === 'PrismaClientValidationError')
    );
}

export function isPrismaClientUnknownRequestError(
    error: unknown,
): error is PrismaUnknownRequestError {
    return (
        error instanceof Prisma.PrismaClientUnknownRequestError ||
        (error instanceof Error && error.name === 'PrismaClientUnknownRequestError')
    );
}