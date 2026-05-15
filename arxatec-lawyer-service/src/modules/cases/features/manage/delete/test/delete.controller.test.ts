import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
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

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: {
            id: CASE_ID,
        },
        path: `/cases/${CASE_ID}`,
        body: {},
        ...overrides,
    } as unknown as Request;
}

function buildAuthenticatedUser(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'user@test.com',
    } as AuthenticatedUser;
}

function buildWorkspaceAccess(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as WorkspaceAccess;
}

describe('deleteController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina el caso y responde 200 con buildHttpResponse', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const mockResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CASES_MANAGE_MESSAGES.CASE_DELETED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: `/cases/${CASE_ID}`,
            data: null,
        } as BuiltResponse;

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedDeleteService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(mockResponse);

        const result = await deleteController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedDeleteService).toHaveBeenCalledWith(CASE_ID, USER_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_MANAGE_MESSAGES.CASE_DELETED_SUCCESSFULLY,
            `/cases/${CASE_ID}`,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(mockResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el id no es UUID válido y no ejecuta auth ni service', async () => {
        const req = createMockRequest({
            params: {
                id: 'invalid-id',
            },
        });
        const res = createMockResponse();

        await expect(deleteController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedDeleteService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error de deleteService', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedDeleteService.mockRejectedValue(new Error('delete failed'));

        await expect(deleteController(req, res)).rejects.toThrow('delete failed');

        expect(mockedDeleteService).toHaveBeenCalledWith(CASE_ID, USER_ID, WORKSPACE_ID);
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});