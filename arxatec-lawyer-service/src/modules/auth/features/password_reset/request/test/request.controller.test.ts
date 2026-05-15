import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { requestController } from '../presentation/request.controller';
import { requestService } from '../presentation/request.service';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { RequestRequest } from '../domain/request.payload';

jest.mock('../presentation/request.service', () => ({
    requestService: jest.fn(),
}));

const mockedRequestService = requestService as jest.MockedFunction<typeof requestService>;

type PasswordResetRequestControllerRequest = Request<
    Record<string, never>,
    unknown,
    RequestRequest
>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

describe('requestController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 con respuesta HTTP estándar cuando la solicitud es exitosa', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
            },
            path: '/auth/password-reset/request',
        } as PasswordResetRequestControllerRequest;

        const res = createMockResponse();

        mockedRequestService.mockResolvedValue({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });

        await requestController(req, res);

        expect(mockedRequestService).toHaveBeenCalledTimes(1);
        expect(mockedRequestService).toHaveBeenCalledWith({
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
                path: '/auth/password-reset/request',
                timestamp: expect.any(String),
            }),
        );
    });

    it('parsea el body con RequestSchema antes de llamar al service', async () => {
        const req = {
            body: {
                email: '  ada@example.com  ',
            },
            path: '/auth/password-reset/request',
        } as PasswordResetRequestControllerRequest;

        const res = createMockResponse();

        mockedRequestService.mockResolvedValue({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });

        await requestController(req, res);

        expect(mockedRequestService).toHaveBeenCalledWith({
            email: 'ada@example.com',
        });
    });

    it('lanza ZodError cuando el email tiene formato inválido', async () => {
        const req = {
            body: {
                email: 'correo-invalido',
            },
            path: '/auth/password-reset/request',
        } as PasswordResetRequestControllerRequest;

        const res = createMockResponse();

        await expect(requestController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedRequestService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando falta email', async () => {
        const req = {
            body: {},
            path: '/auth/password-reset/request',
        } as PasswordResetRequestControllerRequest;

        const res = createMockResponse();

        await expect(requestController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedRequestService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
            },
            path: '/auth/password-reset/request',
        } as PasswordResetRequestControllerRequest;

        const res = createMockResponse();

        mockedRequestService.mockRejectedValue(new Error('service failed'));

        await expect(requestController(req, res)).rejects.toThrow('service failed');

        expect(mockedRequestService).toHaveBeenCalledTimes(1);
        expect(mockedRequestService).toHaveBeenCalledWith({
            email: 'ada@example.com',
        });

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});