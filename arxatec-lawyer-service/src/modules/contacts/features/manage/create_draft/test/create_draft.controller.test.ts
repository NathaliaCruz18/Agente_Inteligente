import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { createDraftController } from '../presentation/create_draft.controller';
import { createDraftService } from '../presentation/create_draft.service';

jest.mock('../presentation/create_draft.service', () => ({
    createDraftService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedCreateDraftService = jest.mocked(createDraftService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type CreateDraftResult = Awaited<ReturnType<typeof createDraftService>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse<CreateDraftResult>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440002';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440003';

function createMockResponse(): Response {
    const res = {} as Response;

    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);

    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        body: {},
        path: '/contacts/draft',
        ...overrides,
    } as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'user@test.com',
    };
}

function buildWorkspaceAccessMock(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    };
}

function buildDraftResultMock(): CreateDraftResult {
    return {
        contact_id: CONTACT_ID,
        folder_id: FOLDER_ID,
    };
}

function buildHttpResponseMock(data: CreateDraftResult): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.CREATED.code,
        message: HttpStatusCodes.CREATED.message,
        description: CONTACTS_MESSAGES.CONTACT_DRAFT_CREATED,
        timestamp: '2026-01-01T00:00:00.000Z',
        path: '/contacts/draft',
        data,
    };
}

describe('createDraftController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, obtiene workspace, crea draft y responde 201', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const draftResult = buildDraftResultMock();
        const httpResponse = buildHttpResponseMock(draftResult);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateDraftService.mockResolvedValue(draftResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await createDraftController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedCreateDraftService).toHaveBeenCalledTimes(1);
        expect(mockedCreateDraftService).toHaveBeenCalledWith(WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CONTACTS_MESSAGES.CONTACT_DRAFT_CREATED,
            '/contacts/draft',
            draftResult,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError si el body trae campos no permitidos', async () => {
        const req = createMockRequest({
            body: {
                full_name: 'No debería venir aquí',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(createDraftController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedCreateDraftService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createDraftService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateDraftService.mockRejectedValue(new Error('service failed'));

        await expect(createDraftController(req, res)).rejects.toThrow('service failed');

        expect(mockedCreateDraftService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});