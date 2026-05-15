import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { resendController } from '../presentation/resend.controller';
import { resendService } from '../presentation/resend.service';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { ResendRequest } from '../domain/resend.payload';

jest.mock('../presentation/resend.service', () => ({
    resendService: jest.fn(),
}));

const mockedResendService = resendService as jest.MockedFunction<typeof resendService>;

type ResendControllerRequest = Request<Record<string, never>, unknown, ResendRequest>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

describe('registration resendController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 con respuesta HTTP estándar cuando el reenvío es exitoso', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
            },
            path: '/auth/registration/resend',
        } as ResendControllerRequest;

        const res = createMockResponse();

        mockedResendService.mockResolvedValue({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });

        await resendController(req, res);

        expect(mockedResendService).toHaveBeenCalledTimes(1);
        expect(mockedResendService).toHaveBeenCalledWith({
            email: 'ada@example.com',
        });

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                status: HttpStatusCodes.OK.code,
                message: HttpStatusCodes.OK.message,
                description: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
                path: '/auth/registration/resend',
                timestamp: expect.any(String),
            }),
        );
    });

    it('parsea y trimmea email antes de llamar al service', async () => {
        const req = {
            body: {
                email: '  ada@example.com  ',
            },
            path: '/auth/registration/resend',
        } as ResendControllerRequest;

        const res = createMockResponse();

        mockedResendService.mockResolvedValue({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });

        await resendController(req, res);

        expect(mockedResendService).toHaveBeenCalledWith({
            email: 'ada@example.com',
        });
    });

    it('lanza ZodError cuando el email tiene formato inválido', async () => {
        const req = {
            body: {
                email: 'correo-invalido',
            },
            path: '/auth/registration/resend',
        } as ResendControllerRequest;

        const res = createMockResponse();

        await expect(resendController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedResendService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando falta email', async () => {
        const req = {
            body: {},
            path: '/auth/registration/resend',
        } as ResendControllerRequest;

        const res = createMockResponse();

        await expect(resendController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedResendService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
            },
            path: '/auth/registration/resend',
        } as ResendControllerRequest;

        const res = createMockResponse();

        mockedResendService.mockRejectedValue(new Error('service failed'));

        await expect(resendController(req, res)).rejects.toThrow('service failed');

        expect(mockedResendService).toHaveBeenCalledTimes(1);
        expect(mockedResendService).toHaveBeenCalledWith({
            email: 'ada@example.com',
        });

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});