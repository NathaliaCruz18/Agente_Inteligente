import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { searchController } from '../presentation/search.controller';
import { searchService } from '../presentation/search.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../presentation/search.service', () => ({
    searchService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedSearchService = searchService as jest.MockedFunction<typeof searchService>;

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
type SearchResult = Awaited<ReturnType<typeof searchService>>;
type SearchHttpResponse = ReturnType<typeof buildHttpResponse<SearchResult>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        body: {},
        path: '/assistant/conversations/search',
        ...overrides,
    } as unknown as Request;
}

function buildAuthenticatedUser(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'user@test.com',
    };
}

function buildWorkspaceAccess(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as unknown as WorkspaceAccess;
}

function buildSearchResult(): SearchResult {
    return [
        {
            conversation_id: '550e8400-e29b-41d4-a716-446655440002',
            title: 'Contrato laboral',
            updated_at: '2026-01-02T07:00:00-05:00',
            matches: [
                {
                    message_id: '550e8400-e29b-41d4-a716-446655440003',
                    content: 'Contenido relacionado con contrato laboral',
                    role: 'USER',
                    created_at: new Date('2026-01-01T10:00:00.000Z'),
                },
            ],
        },
    ];
}

describe('searchController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('llama a searchService y retorna respuesta exitosa', async () => {
        const req = createMockRequest({
            body: { query: 'contrato' },
        });
        const res = createMockResponse();

        const serviceResult = buildSearchResult();

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_SEARCH_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
            data: serviceResult,
        } as unknown as SearchHttpResponse;

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedSearchService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await searchController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedSearchService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            { query: 'contrato' },
            USER_ID,
        );
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.CONVERSATION_SEARCH_SUCCESSFULLY,
            req.path,
            serviceResult,
        );
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('normaliza query con trim antes de llamar al service', async () => {
        const req = createMockRequest({
            body: { query: '  contrato  ' },
        });
        const res = createMockResponse();

        const serviceResult = buildSearchResult();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedSearchService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue({
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_SEARCH_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
            data: serviceResult,
        } as unknown as SearchHttpResponse);

        await searchController(req, res);

        expect(mockedSearchService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            { query: 'contrato' },
            USER_ID,
        );
    });

    it('lanza ZodError cuando query está vacío después de trim', async () => {
        const req = createMockRequest({
            body: { query: '   ' },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());

        await expect(searchController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedSearchService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando query no es string', async () => {
        const req = createMockRequest({
            body: { query: 123 },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());

        await expect(searchController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedSearchService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando searchService falla', async () => {
        const req = createMockRequest({
            body: { query: 'contrato' },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedSearchService.mockRejectedValue(new Error('service failed'));

        await expect(searchController(req, res)).rejects.toThrow('service failed');

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});