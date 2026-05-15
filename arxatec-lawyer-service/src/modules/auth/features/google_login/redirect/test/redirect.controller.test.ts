import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { validateOAuthState } from '../presentation/redirect.controller';

function createMockRequest(query: Request['query']): Request {
    return {
        query,
    } as unknown as Request;
}

function createMockResponse(): Response {
    return {} as Response;
}

describe('validateOAuthState', () => {
    let next: jest.MockedFunction<NextFunction>;

    beforeEach(() => {
        next = jest.fn();
    });

    it('llama a next cuando state es válido', () => {
        const req = createMockRequest({
            state: '12345678',
        });
        const res = createMockResponse();

        validateOAuthState(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith();
    });

    it('llama a next cuando state no viene porque es opcional', () => {
        const req = createMockRequest({});
        const res = createMockResponse();

        validateOAuthState(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith();
    });

    it('lanza ZodError cuando state es inválido', () => {
        const req = createMockRequest({
            state: '123',
        });
        const res = createMockResponse();

        expect(() => validateOAuthState(req, res, next)).toThrow(ZodError);

        expect(next).not.toHaveBeenCalled();
    });
});