import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import {
  CASES_EXPLORE_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import { takeService } from '../presentation/take.service';
import { takeController } from '../presentation/take.controller';

jest.mock('../presentation/take.service', () => ({
  takeService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
  buildHttpResponse: jest.fn(),
  getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
  getWorkspaceAccess: jest.fn(),
}));

const mockedTakeService = jest.mocked(takeService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type TakeResponseData = { id: string };
type BuiltResponse = ReturnType<typeof buildHttpResponse<TakeResponseData>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CREATED_CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

function createMockResponse(): Response {
  const response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  return response as unknown as Response;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
  const request = {
    params: {
      id: CASE_ID,
    },
    path: `/cases/explore/${CASE_ID}/take`,
    ...overrides,
  };

  return request as unknown as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
  return {
    id: '550e8400-e29b-41d4-a716-446655440099',
    email: 'lawyer@test.com',
  } as AuthenticatedUser;
}

function buildWorkspaceAccessMock(): WorkspaceAccess {
  return {
    id: WORKSPACE_ID,
    name: 'Workspace test',
    role: 'admin',
  } as WorkspaceAccess;
}

function buildHttpResponseMock(path: string): BuiltResponse {
  return {
    status: HttpStatusCodes.CREATED.code,
    message: HttpStatusCodes.CREATED.message,
    description: CASES_EXPLORE_MESSAGES.CASE_TAKEN_SUCCESSFULLY,
    path,
    timestamp: '2026-01-01T00:00:00.000Z',
    data: {
      id: CREATED_CASE_ID,
    },
  };
}

describe('takeController', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('valida params, llama al service y responde 201 con id del caso creado', async () => {
    const req = createMockRequest();
    const res = createMockResponse();
    const user = buildAuthenticatedUserMock();
    const workspace = buildWorkspaceAccessMock();
    const httpResponse = buildHttpResponseMock(req.path);

    mockedGetAuthenticatedUser.mockResolvedValue(user);
    mockedGetWorkspaceAccess.mockResolvedValue(workspace);
    mockedTakeService.mockResolvedValue(CREATED_CASE_ID);
    mockedBuildHttpResponse.mockReturnValue(httpResponse);

    const result = await takeController(req, res);

    expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
    expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
    expect(mockedTakeService).toHaveBeenCalledWith(CASE_ID, user, WORKSPACE_ID);

    expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
      HttpStatusCodes.CREATED.code,
      CASES_EXPLORE_MESSAGES.CASE_TAKEN_SUCCESSFULLY,
      req.path,
      { id: CREATED_CASE_ID },
    );

    expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);
    expect(res.json).toHaveBeenCalledWith(httpResponse);
    expect(result).toBe(res);
  });

  it('lanza ZodError cuando id no es UUID válido', async () => {
    const req = createMockRequest({
      params: {
        id: 'invalid-case-id',
      },
    });
    const res = createMockResponse();

    mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
    mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

    await expect(takeController(req, res)).rejects.toBeInstanceOf(ZodError);

    expect(mockedTakeService).not.toHaveBeenCalled();
    expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('propaga el error cuando takeService falla', async () => {
    const req = createMockRequest();
    const res = createMockResponse();

    mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
    mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
    mockedTakeService.mockRejectedValue(new Error('service failed'));

    await expect(takeController(req, res)).rejects.toThrow('service failed');

    expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});