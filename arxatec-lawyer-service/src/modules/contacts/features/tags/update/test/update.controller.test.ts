import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { updateTagController } from '../presentation/update.controller';
import { updateTagService } from '../presentation/update.service';

jest.mock('../presentation/update.service', () => ({
    updateTagService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedUpdateTagService = jest.mocked(updateTagService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type UpdateTagResult = Awaited<ReturnType<typeof updateTagService>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<UpdateTagResult>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '660e8400-e29b-41d4-a716-446655440000';
const TAG_ID = '770e8400-e29b-41d4-a716-446655440000';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: {
            tag_id: TAG_ID,
        },
        body: {
            name: 'Cliente VIP',
            color: 'blue',
        },
        path: `/contacts/tags/${TAG_ID}`,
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

describe('updateTagController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza un tag y retorna respuesta 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const updatedTag: UpdateTagResult = {
            id: TAG_ID,
            name: 'Cliente VIP',
            color: 'blue',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-02T00:00:00.000Z'),
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CONTACTS_MESSAGES.CONTACT_TAG_UPDATED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
            data: updatedTag,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedUpdateTagService.mockResolvedValue(updatedTag);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await updateTagController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedUpdateTagService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            {
                tag_id: TAG_ID,
            },
            {
                name: 'Cliente VIP',
                color: 'blue',
            },
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CONTACT_TAG_UPDATED_SUCCESSFULLY,
            req.path,
            updatedTag,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando tag_id tiene formato inválido', async () => {
        const req = createMockRequest({
            params: {
                tag_id: 'tag-1',
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(updateTagController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateTagService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando body está vacío', async () => {
        const req = createMockRequest({
            body: {},
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(updateTagController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateTagService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando updateTagService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedUpdateTagService.mockRejectedValue(new Error('service failed'));

        await expect(updateTagController(req, res)).rejects.toThrow('service failed');

        expect(mockedUpdateTagService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});