import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { validateOAuthState } from '../presentation/redirect.controller';

describe('validateOAuthState', () => {
    it('llama a next cuando el query state es válido', () => {
        const req = {
            query: {
                state: 'microsoft-oauth-state',
            },
        } as unknown as Request;

        const res = {} as Response;
        const next = jest.fn() as NextFunction;

        validateOAuthState(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('llama a next cuando el query no incluye state porque es opcional', () => {
        const req = {
            query: {},
        } as unknown as Request;

        const res = {} as Response;
        const next = jest.fn() as NextFunction;

        validateOAuthState(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('lanza ZodError con mensaje esperado y no llama a next cuando state tiene menos de 8 caracteres', () => {
        const req = {
            query: {
                state: 'short',
            },
        } as unknown as Request;

        const res = {} as Response;
        const next = jest.fn() as NextFunction;

        let caughtError: unknown;

        try {
            validateOAuthState(req, res, next);
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(ZodError);
        expect((caughtError as ZodError).issues[0]?.message).toBe('Invalid OAuth state');
        expect(next).not.toHaveBeenCalled();
    });
});