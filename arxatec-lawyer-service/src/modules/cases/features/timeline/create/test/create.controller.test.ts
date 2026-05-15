import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { createController } from '../presentation/create.controller';
import { createService } from '../presentation/create.service';

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

jest.mock('../presentation/create.service', () => ({
    createService: jest.fn(),
}));

const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedCreateService = jest.mocked(createService);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

function createMockResponse(): Response {
    const response = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };

    return response as unknown as Response;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    const request = {
        params: {
            case_id: CASE_ID,
        },
        body: {},
        path: `/cases/${CASE_ID}/timeline`,
        ...overrides,
    };

    return request as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'lawyer@test.com',
    };
}

function buildWorkspaceAccessMock(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as WorkspaceAccess;
}

function buildHttpResponseMock(path: string): BuiltResponse {
    return {
        status: HttpStatusCodes.CREATED.code,
        message: HttpStatusCodes.CREATED.message,
        description: CASE_TIMELINE_MESSAGES.CASE_TIMELINE_CREATED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path,
    };
}

describe('createController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida request, llama createService y retorna 201', async () => {
        const req = createMockRequest({
            body: {
                file_id: FILE_ID,
                date_iso: '2026-01-15',
                precision: 'day',
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
                participants: ['Juan Pérez'],
                page: '3',
                evidence: 'Acta judicial',
            },
        });
        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock(req.path);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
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
                case_id: CASE_ID,
                file_id: FILE_ID,
                date_iso: '2026-01-15',
                precision: 'day',
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
                participants: ['Juan Pérez'],
                page: 3,
                evidence: 'Acta judicial',
            },
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CASE_TIMELINE_MESSAGES.CASE_TIMELINE_CREATED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('inyecta case_id desde params y aplica defaults del schema', async () => {
        const req = createMockRequest({
            body: {
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
            },
        });
        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock(req.path);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await createController(req, res);

        expect(mockedCreateService).toHaveBeenCalledTimes(1);
        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
                precision: 'unknown',
                participants: [],
            },
            WORKSPACE_ID,
        );
    });

    it('lanza ZodError cuando case_id de params es inválido', async () => {
        const req = createMockRequest({
            params: {
                case_id: 'case-1',
            },
            body: {
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando el body es inválido', async () => {
        const req = createMockRequest({
            body: {
                title: 123,
                description: 'Se realizó la audiencia inicial.',
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createService falla', async () => {
        const req = createMockRequest({
            body: {
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateService.mockRejectedValue(new Error('service failed'));

        await expect(createController(req, res)).rejects.toThrow('service failed');

        expect(mockedCreateService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});