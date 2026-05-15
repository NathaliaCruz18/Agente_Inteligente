import type { Request, Response } from 'express';

import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { getListTagsController } from '../presentation/get_list.controller';
import { getListTagsService } from '../presentation/get_list.service';

jest.mock('../presentation/get_list.service', () => ({
    getListTagsService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetListTagsService = jest.mocked(getListTagsService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type GetListTagsResult = Awaited<ReturnType<typeof getListTagsService>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<GetListTagsResult>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '660e8400-e29b-41d4-a716-446655440000';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        path: '/contacts/tags',
        ...overrides,
    } as unknown as Request;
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

describe('getListTagsController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lista los tags del workspace y retorna respuesta 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const serviceResult: GetListTagsResult = {
            tags: [
                {
                    id: '770e8400-e29b-41d4-a716-446655440000',
                    name: 'Cliente',
                    color: 'blue',
                    created_at: new Date('2026-01-01T00:00:00.000Z'),
                    updated_at: new Date('2026-01-01T00:00:00.000Z'),
                },
            ],
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CONTACTS_MESSAGES.CONTACT_TAGS_LISTED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
            data: serviceResult,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListTagsService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListTagsController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListTagsService).toHaveBeenCalledTimes(1);
        expect(mockedGetListTagsService).toHaveBeenCalledWith(WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CONTACT_TAGS_LISTED_SUCCESSFULLY,
            req.path,
            serviceResult,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('retorna tags vacío cuando el service retorna una lista vacía', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const serviceResult: GetListTagsResult = {
            tags: [],
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CONTACTS_MESSAGES.CONTACT_TAGS_LISTED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
            data: serviceResult,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListTagsService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListTagsController(req, res);

        expect(mockedGetListTagsService).toHaveBeenCalledWith(WORKSPACE_ID);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CONTACT_TAGS_LISTED_SUCCESSFULLY,
            req.path,
            serviceResult,
        );
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('propaga el error cuando getListTagsService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListTagsService.mockRejectedValue(new Error('service failed'));

        await expect(getListTagsController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetListTagsService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});