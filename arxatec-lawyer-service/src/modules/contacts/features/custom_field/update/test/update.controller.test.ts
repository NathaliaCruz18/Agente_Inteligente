import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateCustomFieldController } from '../presentation/update.controller';
import { updateCustomFieldService } from '../presentation/update.service';

jest.mock('../presentation/update.service', () => ({
    updateCustomFieldService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedUpdateCustomFieldService = jest.mocked(updateCustomFieldService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type UpdatedCustomField = Awaited<ReturnType<typeof updateCustomFieldService>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse<{ custom_field: UpdatedCustomField }>>;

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
        body: {
            type: 'text',
            title: 'Empresa',
            description: 'Empresa donde trabaja',
            value: 'Arxatec',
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

function buildUpdatedCustomFieldMock(): UpdatedCustomField {
    return {
        id: FIELD_ID,
        type: 'text',
        title: 'Empresa',
        description: 'Empresa donde trabaja',
        value: 'Arxatec',
        created_at: new Date('2026-01-01T00:00:00.000Z'),
    };
}

function buildHttpResponseMock(data: {
    custom_field: UpdatedCustomField;
}): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CONTACTS_MESSAGES.CUSTOM_FIELD_UPDATED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path: `/contacts/${CONTACT_ID}/custom-fields/${FIELD_ID}`,
        data,
    };
}

describe('updateCustomFieldController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, valida params/body, actualiza custom field y responde 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const updated = buildUpdatedCustomFieldMock();
        const responseData = { custom_field: updated };
        const httpResponse = buildHttpResponseMock(responseData);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedUpdateCustomFieldService.mockResolvedValue(updated);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await updateCustomFieldController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedUpdateCustomFieldService).toHaveBeenCalledTimes(1);
        expect(mockedUpdateCustomFieldService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            {
                id: CONTACT_ID,
                field_id: FIELD_ID,
            },
            {
                type: 'text',
                title: 'Empresa',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
            },
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CUSTOM_FIELD_UPDATED_SUCCESSFULLY,
            req.path,
            responseData,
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

        await expect(updateCustomFieldController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateCustomFieldService).not.toHaveBeenCalled();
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

        await expect(updateCustomFieldController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateCustomFieldService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError si body es inválido', async () => {
        const req = createMockRequest({
            body: {
                type: 'text',
                title: '',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(updateCustomFieldController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateCustomFieldService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando updateCustomFieldService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedUpdateCustomFieldService.mockRejectedValue(new Error('service failed'));

        await expect(updateCustomFieldController(req, res)).rejects.toThrow('service failed');

        expect(mockedUpdateCustomFieldService).toHaveBeenCalledTimes(1);
        expect(mockedUpdateCustomFieldService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            {
                id: CONTACT_ID,
                field_id: FIELD_ID,
            },
            {
                type: 'text',
                title: 'Empresa',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
            },
        );

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});