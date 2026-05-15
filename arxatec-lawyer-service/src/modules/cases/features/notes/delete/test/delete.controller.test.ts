import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { deleteController } from '../presentation/delete.controller';
import { deleteService } from '../presentation/delete.service';

jest.mock('../presentation/delete.service', () => ({
    deleteService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedDeleteService = jest.mocked(deleteService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse>;

const NOTE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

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
            id: NOTE_ID,
        },
        path: `/notes/${NOTE_ID}`,
        ...overrides,
    };

    return request as unknown as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
    return {
        id: '550e8400-e29b-41d4-a716-446655440099',
        email: 'user@test.com',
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
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CASES_NOTES_MESSAGES.NOTE_DELETED_SUCCESSFULLY,
        path,
        timestamp: '2026-01-01T00:00:00.000Z',
    };
}

describe('deleteController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params, llama al service y responde 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock(req.path);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedDeleteService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await deleteController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedDeleteService).toHaveBeenCalledWith(NOTE_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_NOTES_MESSAGES.NOTE_DELETED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando id es inválido', async () => {
        const req = createMockRequest({
            params: {
                id: 'invalid-note-id',
            },
        });
        const res = createMockResponse();

        await expect(deleteController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedDeleteService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando deleteService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedDeleteService.mockRejectedValue(new Error('service failed'));

        await expect(deleteController(req, res)).rejects.toThrow('service failed');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});