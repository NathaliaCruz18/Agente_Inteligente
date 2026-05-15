import type { Request, Response } from 'express';

import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

import { archiveController } from '../presentation/archive.controller';
import { archiveService } from '../presentation/archive.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

jest.mock('../presentation/archive.service', () => ({
    archiveService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedArchiveService = jest.mocked(archiveService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

function buildRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: {
            id: CASE_ID,
        },
        path: `/cases/${CASE_ID}/archive`,
        ...overrides,
    } as Request;
}

function buildResponse(): Response {
    const response = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };

    return response as unknown as Response;
}

describe('archiveController', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
            email: 'user@example.com',
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedArchiveService.mockResolvedValue();

        mockedBuildHttpResponse.mockReturnValue({
            status: HttpStatusCodes.OK.code,
            message: CASES_MANAGE_MESSAGES.CASE_ARCHIVED_SUCCESSFULLY,
            description: CASES_MANAGE_MESSAGES.CASE_ARCHIVED_SUCCESSFULLY,
            path: `/cases/${CASE_ID}/archive`,
            timestamp: new Date().toISOString(),
            data: null,
        });
    });

    it('archiva un caso y responde 200 con buildHttpResponse', async () => {
        const req = buildRequest();
        const res = buildResponse();

        await archiveController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedArchiveService).toHaveBeenCalledTimes(1);
        expect(mockedArchiveService).toHaveBeenCalledWith(CASE_ID, USER_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_MANAGE_MESSAGES.CASE_ARCHIVED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
    });

    it('lanza error de validación cuando el id no tiene formato UUID', async () => {
        const req = buildRequest({
            params: {
                id: 'invalid-case-id',
            },
        });
        const res = buildResponse();

        await expect(archiveController(req, res)).rejects.toThrow();

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedArchiveService).not.toHaveBeenCalled();

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga errores del service y no responde manualmente', async () => {
        const req = buildRequest();
        const res = buildResponse();

        const serviceError = new Error('case already archived');

        mockedArchiveService.mockRejectedValue(serviceError);

        await expect(archiveController(req, res)).rejects.toThrow('case already archived');

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);

        expect(mockedArchiveService).toHaveBeenCalledTimes(1);
        expect(mockedArchiveService).toHaveBeenCalledWith(CASE_ID, USER_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});