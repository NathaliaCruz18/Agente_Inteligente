import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { verifyCodeController } from '../presentation/verify_code.controller';
import { verifyCodeService } from '../presentation/verify_code.service';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { VerifyCodeRequest } from '../domain/verify_code.payload';

jest.mock('../presentation/verify_code.service', () => ({
    verifyCodeService: jest.fn(),
}));

const mockedVerifyCodeService = verifyCodeService as jest.MockedFunction<typeof verifyCodeService>;

type VerifyCodeControllerRequest = Request<
    Record<string, never>,
    unknown,
    VerifyCodeRequest
>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

describe('registration verifyCodeController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 201 con respuesta HTTP estándar cuando la verificación es exitosa', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                code: '1234',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        mockedVerifyCodeService.mockResolvedValue({
            message: AUTH_MESSAGES.USER_VERIFIED_AND_REGISTERED_SUCCESSFULLY,
        });

        await verifyCodeController(req, res);

        expect(mockedVerifyCodeService).toHaveBeenCalledTimes(1);
        expect(mockedVerifyCodeService).toHaveBeenCalledWith({
            email: 'ada@example.com',
            code: '1234',
        });

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                status: HttpStatusCodes.CREATED.code,
                message: HttpStatusCodes.CREATED.message,
                description: AUTH_MESSAGES.USER_VERIFIED_AND_REGISTERED_SUCCESSFULLY,
                path: '/auth/registration/verify-code',
                timestamp: expect.any(String),
            }),
        );
    });

    it('parsea y trimmea email/code antes de llamar al service', async () => {
        const req = {
            body: {
                email: '  ada@example.com  ',
                code: '1234',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        mockedVerifyCodeService.mockResolvedValue({
            message: AUTH_MESSAGES.USER_VERIFIED_AND_REGISTERED_SUCCESSFULLY,
        });

        await verifyCodeController(req, res);

        expect(mockedVerifyCodeService).toHaveBeenCalledWith({
            email: 'ada@example.com',
            code: '1234',
        });
    });

    it('lanza ZodError cuando el email tiene formato inválido', async () => {
        const req = {
            body: {
                email: 'correo-invalido',
                code: '1234',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        await expect(verifyCodeController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedVerifyCodeService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando code tiene menos de 4 caracteres', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                code: '12',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        await expect(verifyCodeController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedVerifyCodeService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando code tiene más de 4 caracteres', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                code: '12345',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        await expect(verifyCodeController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedVerifyCodeService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando code contiene caracteres no numéricos', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                code: '12A4',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        await expect(verifyCodeController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedVerifyCodeService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando falta email', async () => {
        const req = {
            body: {
                code: '1234',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        await expect(verifyCodeController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedVerifyCodeService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando falta code', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        await expect(verifyCodeController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedVerifyCodeService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                code: '1234',
            },
            path: '/auth/registration/verify-code',
        } as VerifyCodeControllerRequest;

        const res = createMockResponse();

        mockedVerifyCodeService.mockRejectedValue(new Error('service failed'));

        await expect(verifyCodeController(req, res)).rejects.toThrow('service failed');

        expect(mockedVerifyCodeService).toHaveBeenCalledTimes(1);
        expect(mockedVerifyCodeService).toHaveBeenCalledWith({
            email: 'ada@example.com',
            code: '1234',
        });

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});