import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { createCustomFieldController } from '../presentation/create.controller';
import { createCustomFieldService } from '../presentation/create.service';

jest.mock('../presentation/create.service', () => ({
    createCustomFieldService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedCreateCustomFieldService = jest.mocked(createCustomFieldService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type CreatedCustomField = Awaited<ReturnType<typeof createCustomFieldService>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse<{ custom_field: CreatedCustomField }>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440002';
const CUSTOM_FIELD_ID = '550e8400-e29b-41d4-a716-446655440003';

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
        body: {
            type: 'text',
            title: 'Empresa',
            description: 'Empresa donde trabaja',
            value: 'Arxatec',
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

function buildCreatedCustomFieldMock(): CreatedCustomField {
    return {
        id: CUSTOM_FIELD_ID,
        type: 'text',
        title: 'Empresa',
        description: 'Empresa donde trabaja',
        value: 'Arxatec',
        created_at: new Date('2026-01-01T00:00:00.000Z'),
    };
}

function buildHttpResponseMock(data: {
    custom_field: CreatedCustomField;
}): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.CREATED.code,
        message: HttpStatusCodes.CREATED.message,
        description: CONTACTS_MESSAGES.CUSTOM_FIELD_CREATED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path: `/contacts/${CONTACT_ID}/custom-fields`,
        data,
    };
}

describe('createCustomFieldController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, valida params/body, crea custom field y responde 201', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const created = buildCreatedCustomFieldMock();
        const responseData = { custom_field: created };
        const httpResponse = buildHttpResponseMock(responseData);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateCustomFieldService.mockResolvedValue(created);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await createCustomFieldController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedCreateCustomFieldService).toHaveBeenCalledTimes(1);
        expect(mockedCreateCustomFieldService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                type: 'text',
                title: 'Empresa',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
            },
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CONTACTS_MESSAGES.CUSTOM_FIELD_CREATED_SUCCESSFULLY,
            req.path,
            responseData,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError si el id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: {
                id: 'invalid-contact-id',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(createCustomFieldController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedCreateCustomFieldService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError si el body es inválido', async () => {
        const req = createMockRequest({
            body: {
                type: 'text',
                title: '',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(createCustomFieldController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedCreateCustomFieldService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createCustomFieldService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateCustomFieldService.mockRejectedValue(new Error('service failed'));

        await expect(createCustomFieldController(req, res)).rejects.toThrow('service failed');

        expect(mockedCreateCustomFieldService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});