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

type RegistrationRequestControllerRequest = Request<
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

describe('registration requestController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 con respuesta HTTP estándar cuando la solicitud de registro es exitosa', async () => {
        const req = {
            body: {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        mockedRequestService.mockResolvedValue({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });

        await requestController(req, res);

        expect(mockedRequestService).toHaveBeenCalledTimes(1);
        expect(mockedRequestService).toHaveBeenCalledWith({
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            password: 'password-123',
            confirm_password: 'password-123',
        });

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                status: HttpStatusCodes.OK.code,
                message: HttpStatusCodes.OK.message,
                description: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
                path: '/auth/registration/request',
                timestamp: expect.any(String),
            }),
        );
    });

    it('parsea y trimmea el body con RequestSchema antes de llamar al service', async () => {
        const req = {
            body: {
                first_name: '  Ada  ',
                last_name: '  Lovelace  ',
                email: '  ada@example.com  ',
                password: '  password-123  ',
                confirm_password: '  password-123  ',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        mockedRequestService.mockResolvedValue({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });

        await requestController(req, res);

        expect(mockedRequestService).toHaveBeenCalledTimes(1);
        expect(mockedRequestService).toHaveBeenCalledWith({
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            password: 'password-123',
            confirm_password: 'password-123',
        });
    });

    it('lanza ZodError cuando first_name tiene menos de 2 caracteres después de trim', async () => {
        const req = {
            body: {
                first_name: ' A ',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        await expect(requestController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedRequestService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando last_name tiene menos de 2 caracteres después de trim', async () => {
        const req = {
            body: {
                first_name: 'Ada',
                last_name: ' L ',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        await expect(requestController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedRequestService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando el email tiene formato inválido', async () => {
        const req = {
            body: {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'correo-invalido',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        await expect(requestController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedRequestService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando password tiene menos de 8 caracteres', async () => {
        const req = {
            body: {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: '123',
                confirm_password: '123',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        await expect(requestController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedRequestService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando password y confirm_password no coinciden', async () => {
        const req = {
            body: {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-456',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        await expect(requestController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedRequestService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            body: {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            },
            path: '/auth/registration/request',
        } as RegistrationRequestControllerRequest;

        const res = createMockResponse();

        mockedRequestService.mockRejectedValue(new Error('service failed'));

        await expect(requestController(req, res)).rejects.toThrow('service failed');

        expect(mockedRequestService).toHaveBeenCalledTimes(1);
        expect(mockedRequestService).toHaveBeenCalledWith({
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            password: 'password-123',
            confirm_password: 'password-123',
        });

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});