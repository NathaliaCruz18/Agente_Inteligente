import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import type { AuthUser, RequestWorkspace } from '../../../../../types';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';
import { createController } from '../presentation/create.controller';
import { createService } from '../presentation/create.service';

jest.mock('../presentation/create.service', () => ({
    createService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedCreateService = jest.mocked(createService);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

type BuiltResponse = ReturnType<typeof buildHttpResponse>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440002';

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
        path: '/calendar',
        ...overrides,
    };

    return request as unknown as Request;
}

function buildUserMock(overrides: Partial<AuthUser> = {}): AuthUser {
    return {
        id: USER_ID,
        email: 'ada@example.com',
        name: 'Ada Lovelace',
        ...overrides,
    };
}

function buildWorkspaceMock(
    overrides: Partial<RequestWorkspace> = {},
): RequestWorkspace {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace Test',
        role: 'owner',
        ...overrides,
    };
}

function buildHttpResponseMock(path: string): BuiltResponse {
    return {
        status: HttpStatusCodes.CREATED.code,
        message: HttpStatusCodes.CREATED.message,
        description: CALENDAR_MESSAGES.EVENT_CREATED_SUCCESSFULLY,
        path,
        timestamp: '2026-04-01T00:00:00.000Z',
    };
}

describe('createController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 201 cuando la creación del evento es exitosa', async () => {
        const req = createMockRequest({
            body: {
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                location: 'Sala 1',
                color: 'blue',
                reminder_minutes: 30,
                case_id: CASE_ID,
            },
            path: '/calendar',
        });
        const res = createMockResponse();

        const user = buildUserMock();
        const workspace = buildWorkspaceMock();
        const httpResponse = buildHttpResponseMock('/calendar');

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await createController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedCreateService).toHaveBeenCalledTimes(1);
        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                location: 'Sala 1',
                color: 'blue',
                reminder_minutes: 30,
                case_id: CASE_ID,
            },
            user,
            workspace,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CALENDAR_MESSAGES.EVENT_CREATED_SUCCESSFULLY,
            '/calendar',
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el body es inválido y no llama al service', async () => {
        const req = createMockRequest({
            body: {
                title: 'ab',
                start_date: 'fecha-invalida',
                end_date: '2026-04-01T09:00:00.000Z',
                color: 'blue',
            },
            path: '/calendar',
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceMock());

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando start_date no es menor que end_date', async () => {
        const req = createMockRequest({
            body: {
                title: 'Audiencia inicial',
                start_date: '2026-04-01T11:00:00.000Z',
                end_date: '2026-04-01T10:00:00.000Z',
                color: 'blue',
            },
            path: '/calendar',
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceMock());

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createService falla', async () => {
        const req = createMockRequest({
            body: {
                title: 'Audiencia inicial',
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                color: 'blue',
            },
            path: '/calendar',
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceMock());
        mockedCreateService.mockRejectedValue(new Error('service failed'));

        await expect(createController(req, res)).rejects.toThrow('service failed');

        expect(mockedCreateService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});