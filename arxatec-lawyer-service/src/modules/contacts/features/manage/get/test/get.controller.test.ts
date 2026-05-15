import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getController } from '../presentation/get.controller';
import { getService } from '../presentation/get.service';

jest.mock('../presentation/get.service', () => ({
    getService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetService = jest.mocked(getService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type ContactDetailResult = Awaited<ReturnType<typeof getService>>;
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

function buildContactDetailMock(): ContactDetailResult {
    return {
        id: CONTACT_ID,
        profile_image: 'https://cdn.test/profile.png',
        full_name: 'Juan Pérez',
        email: 'juan@test.com',
        phone: '987654321',
        dni: '12345678',
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        archived: false,
        is_draft: false,
        tags: [
            {
                id: '550e8400-e29b-41d4-a716-446655440003',
                name: 'Cliente VIP',
                color: 'blue',
            },
        ],
        custom_fields: [
            {
                id: '550e8400-e29b-41d4-a716-446655440004',
                type: 'text',
                title: 'Empresa',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
                created_at: new Date('2026-01-02T00:00:00.000Z'),
            },
        ],
    };
}

function buildHttpResponseMock(data: ContactDetailResult): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CONTACTS_MESSAGES.CONTACT_FOUND,
        timestamp: '2026-01-01T00:00:00.000Z',
        path: `/contacts/${CONTACT_ID}`,
        data,
    };
}

describe('getController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, obtiene workspace, busca contacto y responde 200 con data', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const contact = buildContactDetailMock();
        const httpResponse = buildHttpResponseMock(contact);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetService.mockResolvedValue(contact);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetService).toHaveBeenCalledTimes(1);
        expect(mockedGetService).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CONTACT_FOUND,
            `/contacts/${CONTACT_ID}`,
            contact,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError si el id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: {
                id: 'invalid-contact-id',
            },
            path: '/contacts/invalid-contact-id',
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(getController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando getService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetService.mockRejectedValue(new Error('service failed'));

        await expect(getController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetService).toHaveBeenCalledTimes(1);
        expect(mockedGetService).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});