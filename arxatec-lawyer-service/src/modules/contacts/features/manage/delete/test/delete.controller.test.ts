import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { deleteController } from '../presentation/delete.controller';
import { deleteService } from '../presentation/delete.service';

jest.mock('../presentation/delete.service', () => ({
    deleteService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedDeleteService = jest.mocked(deleteService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440002';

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
        path: `/contacts/${CONTACT_ID}`,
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

function buildHttpResponseMock(): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CONTACTS_MESSAGES.CONTACT_DELETED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path: `/contacts/${CONTACT_ID}`,
    };
}

describe('deleteController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, obtiene workspace, elimina contacto y responde 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedDeleteService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await deleteController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedDeleteService).toHaveBeenCalledTimes(1);
        expect(mockedDeleteService).toHaveBeenCalledWith(WORKSPACE_ID, {
            id: CONTACT_ID,
        });

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CONTACT_DELETED_SUCCESSFULLY,
            `/contacts/${CONTACT_ID}`,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: {
                id: 'contact-invalid',
            },
            path: '/contacts/contact-invalid',
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(deleteController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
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

        expect(mockedDeleteService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});