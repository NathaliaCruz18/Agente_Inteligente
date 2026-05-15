import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteCustomFieldController } from '../presentation/delete.controller';
import { deleteCustomFieldService } from '../presentation/delete.service';

jest.mock('../presentation/delete.service', () => ({
    deleteCustomFieldService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedDeleteCustomFieldService = jest.mocked(deleteCustomFieldService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse>;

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
            field_id: FIELD_ID,
        },
        path: `/contacts/${CONTACT_ID}/custom-fields/${FIELD_ID}`,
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

function buildHttpResponseMock(path: string): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CONTACTS_MESSAGES.CUSTOM_FIELD_DELETED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path,
    };
}

describe('deleteCustomFieldController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, valida params, elimina custom field y responde 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock(req.path);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedDeleteCustomFieldService.mockImplementation(async (): Promise<void> => { });
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await deleteCustomFieldController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedDeleteCustomFieldService).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCustomFieldService).toHaveBeenCalledWith(WORKSPACE_ID, {
            id: CONTACT_ID,
            field_id: FIELD_ID,
        });

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CUSTOM_FIELD_DELETED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError si contact id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: {
                id: 'invalid-contact-id',
                field_id: FIELD_ID,
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(deleteCustomFieldController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedDeleteCustomFieldService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError si field_id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: {
                id: CONTACT_ID,
                field_id: 'invalid-field-id',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(deleteCustomFieldController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedDeleteCustomFieldService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando deleteCustomFieldService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedDeleteCustomFieldService.mockRejectedValue(new Error('service failed'));

        await expect(deleteCustomFieldController(req, res)).rejects.toThrow('service failed');

        expect(mockedDeleteCustomFieldService).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCustomFieldService).toHaveBeenCalledWith(WORKSPACE_ID, {
            id: CONTACT_ID,
            field_id: FIELD_ID,
        });

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});