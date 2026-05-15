import type { Express, Request, Response } from 'express';

import { createController } from '../../presentation/create.controller';
import { createService } from '../../presentation/create.service';
import { getAuthenticatedUser } from '../../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../../utils/workspace_access';
import { ACTOR_TYPE, type AuthenticatedRequest, type PlanSnapshot } from '../../../../../../../types';

jest.mock('../../presentation/create.service', () => ({
    createService: jest.fn(),
}));

jest.mock('../../../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedCreateService = createService as jest.MockedFunction<typeof createService>;
const mockedGetAuthenticatedUser = getAuthenticatedUser as jest.MockedFunction<
    typeof getAuthenticatedUser
>;
const mockedGetWorkspaceAccess = getWorkspaceAccess as jest.MockedFunction<
    typeof getWorkspaceAccess
>;

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';

function createMockResponse(): Response {
    return {} as Response;
}

function createMockPlan(): PlanSnapshot {
    return {
        id: 'plan-1',
        code: 'basic',
        name: 'Basic',
        active: true,
        max_users: 1,
        cases_limit: 2,
        storage_limit: BigInt(1024),
        credits_limit: 10,
        word_addin: false,
        provider_product_id: 'provider-product-1',
        subscription_status: 'active',
        current_period_end: new Date('2026-12-31T23:59:59.000Z'),
        cancel_at_period_end: false,
    };
}

function createMockRequest(overrides: Partial<AuthenticatedRequest> = {}): Request {
    return {
        body: {
            conversation_id: CONVERSATION_ID,
            case_id: CASE_ID,
            role: ACTOR_TYPE.LAWYER,
            content: 'Hola assistant',
            existing_file_ids: [],
        },
        files: [],
        plan: createMockPlan(),
        ...overrides,
    } as unknown as Request;
}

describe('createController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida el payload y llama a createService con usuario, workspace, files y plan', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const user: AuthenticatedUser = {
            id: 'user-1',
            email: 'user@test.com',
        };

        const workspace = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        } as unknown as WorkspaceAccess;

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateService.mockResolvedValue(undefined);

        await createController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                conversation_id: CONVERSATION_ID,
                case_id: CASE_ID,
                role: ACTOR_TYPE.LAWYER,
                content: 'Hola assistant',
                existing_file_ids: [],
            },
            'user-1',
            'workspace-1',
            res,
            [],
            createMockPlan(),
        );
    });

    it('usa arreglo vacío cuando req.files no existe', async () => {
        const req = createMockRequest({
            files: undefined,
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: 'user-1',
            email: 'user@test.com',
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: 'workspace-1',
        } as unknown as WorkspaceAccess);

        mockedCreateService.mockResolvedValue(undefined);

        await createController(req, res);

        expect(mockedCreateService).toHaveBeenCalledWith(
            expect.any(Object),
            'user-1',
            'workspace-1',
            res,
            [],
            expect.any(Object),
        );
    });

    it('propaga ZodError si el body es inválido', async () => {
        const req = createMockRequest({
            body: {
                conversation_id: 'invalid-id',
                role: ACTOR_TYPE.LAWYER,
                content: 'Hola',
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: 'user-1',
            email: 'user@test.com',
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: 'workspace-1',
        } as unknown as WorkspaceAccess);

        await expect(createController(req, res)).rejects.toThrow();

        expect(mockedCreateService).not.toHaveBeenCalled();
    });
});