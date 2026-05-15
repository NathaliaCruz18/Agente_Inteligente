import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser, getWorkspaceAccess } from '../../../../../../utils';
import { createTagController } from '../presentation/create.controller';
import { createTagService } from '../presentation/create.service';

jest.mock('../presentation/create.service', () => ({
    createTagService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedCreateTagService = jest.mocked(createTagService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type CreatedTag = Awaited<ReturnType<typeof createTagService>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<CreatedTag>>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        body: {
            name: 'Cliente VIP',
            color: 'blue',
        },
        path: '/contacts/tags',
        ...overrides,
    } as unknown as Request;
}

describe('createTagController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un tag y retorna respuesta 201', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: '660e8400-e29b-41d4-a716-446655440000',
            name: 'Workspace test',
            role: 'admin',
        };

        const createdTag: CreatedTag = {
            id: '770e8400-e29b-41d4-a716-446655440000',
            name: 'Cliente VIP',
            color: 'blue',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.CREATED.code,
            message: HttpStatusCodes.CREATED.message,
            description: CONTACTS_MESSAGES.CONTACT_TAG_CREATED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: '/contacts/tags',
            data: createdTag,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateTagService.mockResolvedValue(createdTag);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await createTagController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedCreateTagService).toHaveBeenCalledWith(workspace.id, {
            name: 'Cliente VIP',
            color: 'blue',
        });
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CONTACTS_MESSAGES.CONTACT_TAG_CREATED_SUCCESSFULLY,
            req.path,
            createdTag,
        );
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('normaliza name antes de llamar al service', async () => {
        const req = createMockRequest({
            body: {
                name: '  Cliente VIP  ',
                color: 'blue',
            },
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: '660e8400-e29b-41d4-a716-446655440000',
            name: 'Workspace test',
            role: 'admin',
        };

        const createdTag: CreatedTag = {
            id: '770e8400-e29b-41d4-a716-446655440000',
            name: 'Cliente VIP',
            color: 'blue',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.CREATED.code,
            message: HttpStatusCodes.CREATED.message,
            description: CONTACTS_MESSAGES.CONTACT_TAG_CREATED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: '/contacts/tags',
            data: createdTag,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateTagService.mockResolvedValue(createdTag);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await createTagController(req, res);

        expect(mockedCreateTagService).toHaveBeenCalledWith(workspace.id, {
            name: 'Cliente VIP',
            color: 'blue',
        });
    });

    it('lanza ZodError cuando name es inválido', async () => {
        const req = createMockRequest({
            body: {
                name: '   ',
                color: 'blue',
            },
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: '660e8400-e29b-41d4-a716-446655440000',
            name: 'Workspace test',
            role: 'admin',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);

        await expect(createTagController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedCreateTagService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createTagService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: '660e8400-e29b-41d4-a716-446655440000',
            name: 'Workspace test',
            role: 'admin',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateTagService.mockRejectedValue(new Error('service failed'));

        await expect(createTagController(req, res)).rejects.toThrow('service failed');

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});