import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { confirmController } from '../presentation/confirm.controller';
import { confirmService } from '../presentation/confirm.service';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { ConfirmRequest } from '../domain/confirm.payload';

jest.mock('../presentation/confirm.service', () => ({
    confirmService: jest.fn(),
}));

const mockedConfirmService = confirmService as jest.MockedFunction<typeof confirmService>;

type ConfirmControllerRequest = Request<
    Record<string, never>,
    unknown,
    ConfirmRequest
>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

describe('confirmController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 201 con respuesta HTTP estándar cuando el reseteo es exitoso', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/password-reset/confirm',
        } as ConfirmControllerRequest;

        const res = createMockResponse();

        mockedConfirmService.mockResolvedValue({
            message: AUTH_MESSAGES.PASSWORD_RESET_SUCCESSFULLY,
        });

        await confirmController(req, res);

        expect(mockedConfirmService).toHaveBeenCalledTimes(1);
        expect(mockedConfirmService).toHaveBeenCalledWith({
            email: 'ada@example.com',
            password: 'password-123',
            confirm_password: 'password-123',
        });

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                status: HttpStatusCodes.CREATED.code,
                message: HttpStatusCodes.CREATED.message,
                description: AUTH_MESSAGES.PASSWORD_RESET_SUCCESSFULLY,
                path: '/auth/password-reset/confirm',
                timestamp: expect.any(String),
            }),
        );
    });

    it('parsea el body con ConfirmSchema antes de llamar al service', async () => {
        const req = {
            body: {
                email: '  ADA@EXAMPLE.COM  ',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/password-reset/confirm',
        } as ConfirmControllerRequest;

        const res = createMockResponse();

        mockedConfirmService.mockResolvedValue({
            message: AUTH_MESSAGES.PASSWORD_RESET_SUCCESSFULLY,
        });

        await confirmController(req, res);

        expect(mockedConfirmService).toHaveBeenCalledWith({
            email: 'ADA@EXAMPLE.COM',
            password: 'password-123',
            confirm_password: 'password-123',
        });
    });

    it('lanza ZodError cuando el email tiene formato inválido', async () => {
        const req = {
            body: {
                email: 'correo-invalido',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/password-reset/confirm',
        } as ConfirmControllerRequest;

        const res = createMockResponse();

        await expect(confirmController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedConfirmService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando la contraseña tiene menos de 8 caracteres', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                password: '123',
                confirm_password: '123',
            },
            path: '/auth/password-reset/confirm',
        } as ConfirmControllerRequest;

        const res = createMockResponse();

        await expect(confirmController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedConfirmService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando password y confirm_password no coinciden', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-456',
            },
            path: '/auth/password-reset/confirm',
        } as ConfirmControllerRequest;

        const res = createMockResponse();

        await expect(confirmController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedConfirmService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            body: {
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/password-reset/confirm',
        } as ConfirmControllerRequest;

        const res = createMockResponse();

        mockedConfirmService.mockRejectedValue(new Error('service failed'));

        await expect(confirmController(req, res)).rejects.toThrow('service failed');

        expect(mockedConfirmService).toHaveBeenCalledTimes(1);
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});