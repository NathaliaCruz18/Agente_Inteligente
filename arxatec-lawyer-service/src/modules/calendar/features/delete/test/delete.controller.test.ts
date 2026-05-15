import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { deleteController } from '../presentation/delete.controller';
import { deleteService } from '../presentation/delete.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';

jest.mock('../presentation/delete.service', () => ({
    deleteService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedDeleteService = deleteService as jest.MockedFunction<typeof deleteService>;
const mockedGetAuthenticatedUser = getAuthenticatedUser as jest.MockedFunction<
    typeof getAuthenticatedUser
>;
const mockedGetWorkspaceAccess = getWorkspaceAccess as jest.MockedFunction<
    typeof getWorkspaceAccess
>;
const mockedBuildHttpResponse = buildHttpResponse as jest.MockedFunction<
    typeof buildHttpResponse
>;

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type DeleteHttpResponse = ReturnType<typeof buildHttpResponse>;

const EVENT_ID = '550e8400-e29b-41d4-a716-446655440000';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: {
            id: EVENT_ID,
        },
        path: `/calendar/${EVENT_ID}`,
        ...overrides,
    } as unknown as Request;
}

function makeUser(): AuthenticatedUser {
    return {
        id: 'user-1',
        email: 'ada@example.com',
        name: 'Ada Lovelace',
    };
}

function makeWorkspace(): WorkspaceAccess {
    return {
        id: 'workspace-1',
        name: 'Workspace Test',
        role: 'owner',
    };
}

describe('deleteController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 cuando la eliminación del evento es exitosa', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const user = makeUser();
        const workspace = makeWorkspace();

        const httpResponse: DeleteHttpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CALENDAR_MESSAGES.EVENT_DELETED_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-03-30T00:00:00.000Z',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedDeleteService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await deleteController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedDeleteService).toHaveBeenCalledWith(EVENT_ID, workspace);

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CALENDAR_MESSAGES.EVENT_DELETED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el id es inválido', async () => {
        const req = createMockRequest({
            params: {
                id: 'no-es-uuid',
            },
            path: '/calendar/no-es-uuid',
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());

        await expect(deleteController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedDeleteService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando deleteService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());
        mockedDeleteService.mockRejectedValue(new Error('service failed'));

        await expect(deleteController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedDeleteService).toHaveBeenCalledWith(EVENT_ID, makeWorkspace());
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});