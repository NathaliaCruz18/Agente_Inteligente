import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { buildHttpResponse } from '../../../../../utils';
import type { EmailLoginResponse } from '../domain/email_login.payload';
import { emailLoginController } from '../presentation/email_login.controller';
import { emailLoginService } from '../presentation/email_login.service';

jest.mock('../presentation/email_login.service', () => ({
  emailLoginService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
  buildHttpResponse: jest.fn(),
}));

const mockedEmailLoginService = jest.mocked(emailLoginService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

type BuiltResponse = ReturnType<typeof buildHttpResponse<EmailLoginResponse>>;

const LOGIN_PATH = '/auth/login';
const CREATION_TIMESTAMP = new Date('2026-01-01T00:00:00.000Z');

function createMockResponse(): Response {
  const response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  return response as unknown as Response;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
  const request = {
    body: {},
    path: LOGIN_PATH,
    ...overrides,
  };

  return request as Request;
}

function buildLoginResponseMock(): EmailLoginResponse {
  return {
    user: {
      id: 'user-1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      onboarding_completed: true,
      creation_timestamp: CREATION_TIMESTAMP,
      profile_image: 'https://example.com/avatar.png',
    },
    token: 'jwt-token',
  };
}

function buildHttpResponseMock(data: EmailLoginResponse): BuiltResponse {
  return {
    status: HttpStatusCodes.OK.code,
    message: HttpStatusCodes.OK.message,
    description: AUTH_MESSAGES.SUCCESSFUL_LOGIN,
    timestamp: '2026-01-01T00:00:00.000Z',
    path: LOGIN_PATH,
    data,
  };
}

describe('emailLoginController', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 200 con respuesta HTTP estándar cuando el login es exitoso', async () => {
    const req = createMockRequest({
      body: {
        email: 'ada@example.com',
        password: 'password-123',
      },
    });
    const res = createMockResponse();

    const serviceResponse = buildLoginResponseMock();
    const httpResponse = buildHttpResponseMock(serviceResponse);

    mockedEmailLoginService.mockResolvedValue(serviceResponse);
    mockedBuildHttpResponse.mockReturnValue(httpResponse);

    const result = await emailLoginController(req, res);

    expect(mockedEmailLoginService).toHaveBeenCalledTimes(1);
    expect(mockedEmailLoginService).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'password-123',
    });

    expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
    expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
      HttpStatusCodes.OK.code,
      AUTH_MESSAGES.SUCCESSFUL_LOGIN,
      LOGIN_PATH,
      serviceResponse,
    );

    expect(res.status).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

    expect(res.json).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith(httpResponse);

    expect(result).toBe(res);
  });

  it('lanza ZodError cuando el email tiene formato inválido', async () => {
    const req = createMockRequest({
      body: {
        email: 'correo-invalido',
        password: 'password-123',
      },
    });
    const res = createMockResponse();

    await expect(emailLoginController(req, res)).rejects.toBeInstanceOf(ZodError);

    expect(mockedEmailLoginService).not.toHaveBeenCalled();
    expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('lanza ZodError cuando password tiene menos de 8 caracteres', async () => {
    const req = createMockRequest({
      body: {
        email: 'ada@example.com',
        password: '123',
      },
    });
    const res = createMockResponse();

    await expect(emailLoginController(req, res)).rejects.toBeInstanceOf(ZodError);

    expect(mockedEmailLoginService).not.toHaveBeenCalled();
    expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('propaga el error cuando emailLoginService falla', async () => {
    const req = createMockRequest({
      body: {
        email: 'ada@example.com',
        password: 'password-123',
      },
    });
    const res = createMockResponse();

    mockedEmailLoginService.mockRejectedValue(new Error('service failed'));

    await expect(emailLoginController(req, res)).rejects.toThrow('service failed');

    expect(mockedEmailLoginService).toHaveBeenCalledTimes(1);
    expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});