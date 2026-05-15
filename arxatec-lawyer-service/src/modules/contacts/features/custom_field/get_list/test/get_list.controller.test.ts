import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getListCustomFieldsController } from '../presentation/get_list.controller';
import { getListCustomFieldsService } from '../presentation/get_list.service';

jest.mock('../presentation/get_list.service', () => ({
    getListCustomFieldsService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetListCustomFieldsService = jest.mocked(getListCustomFieldsService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type ServiceResult = Awaited<ReturnType<typeof getListCustomFieldsService>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse<ServiceResult>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440002';
const FIELD_ID = '550e8400-e29b-41d4-a716-446655440003';

function createMockResponse(): Response {
    const res = {} as Response;

    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);

    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: {
            id: CONTACT_ID,
        },
        path: `/contacts/${CONTACT_ID}/custom-fields`,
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

function buildServiceResultMock(): ServiceResult {
    return {
        custom_fields: [
            {
                id: FIELD_ID,
                type: 'text',
                title: 'Empresa',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
                created_at: new Date('2026-01-01T00:00:00.000Z'),
            },
        ],
    };
}

function buildHttpResponseMock(
    path: string,
    data: ServiceResult,
): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CONTACTS_MESSAGES.CUSTOM_FIELDS_LISTED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path,
        data,
    };
}

describe('getListCustomFieldsController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, valida params, lista custom fields y responde 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const serviceResult = buildServiceResultMock();
        const httpResponse = buildHttpResponseMock(req.path, serviceResult);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListCustomFieldsService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListCustomFieldsController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListCustomFieldsService).toHaveBeenCalledTimes(1);
        expect(mockedGetListCustomFieldsService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            CONTACT_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CUSTOM_FIELDS_LISTED_SUCCESSFULLY,
            req.path,
            serviceResult,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError si el contact id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: {
                id: 'invalid-contact-id',
            },
            path: '/contacts/invalid-contact-id/custom-fields',
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(getListCustomFieldsController(req, res)).rejects.toBeInstanceOf(
            ZodError,
        );

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetListCustomFieldsService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando getListCustomFieldsService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListCustomFieldsService.mockRejectedValue(new Error('service failed'));

        await expect(getListCustomFieldsController(req, res)).rejects.toThrow(
            'service failed',
        );

        expect(mockedGetListCustomFieldsService).toHaveBeenCalledTimes(1);
        expect(mockedGetListCustomFieldsService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            CONTACT_ID,
        );

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});