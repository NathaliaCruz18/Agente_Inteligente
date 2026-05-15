import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse } from '../../../../../../utils';
import { ENTITY_ROLES } from '../../../../../../types';
import { detectSyncController } from '../presentation/detect_sync.controller';
import { detectSyncService } from '../presentation/detect_sync.service';

jest.mock('../presentation/detect_sync.service', () => ({
    detectSyncService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
}));

const mockedDetectSyncService = jest.mocked(detectSyncService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

type BuiltResponse = ReturnType<typeof buildHttpResponse>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440101';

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
            case_id: CASE_ID,
        },
        body: {
            workspace_id: WORKSPACE_ID,
            file_id: FILE_ID,
            entities: [
                {
                    name: 'Juan Pérez',
                    description: 'Demandante principal',
                    alias: ['JP'],
                    rol: ENTITY_ROLES[0],
                    references: [
                        {
                            file_id: FILE_ID,
                            page: 3,
                        },
                    ],
                },
            ],
        },
        path: `/cases/${CASE_ID}/entities/detect-sync`,
        ...overrides,
    };

    return request as unknown as Request;
}

function buildHttpResponseMock(path: string): BuiltResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CASE_ENTITY_MESSAGES.CASE_ENTITY_DETECT_SYNC_SUCCESSFULLY,
        path,
        timestamp: '2026-01-01T00:00:00.000Z',
    };
}

describe('detectSyncController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params/body, llama al service y responde 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock(req.path);

        mockedDetectSyncService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await detectSyncController(req, res);

        expect(mockedDetectSyncService).toHaveBeenCalledWith({
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            file_id: FILE_ID,
            entities: [
                {
                    name: 'Juan Pérez',
                    description: 'Demandante principal',
                    alias: ['JP'],
                    rol: ENTITY_ROLES[0],
                    references: [
                        {
                            file_id: FILE_ID,
                            page: 3,
                        },
                    ],
                },
            ],
        });

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASE_ENTITY_MESSAGES.CASE_ENTITY_DETECT_SYNC_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando case_id es inválido', async () => {
        const req = createMockRequest({
            params: {
                case_id: 'invalid-case-id',
            },
        });
        const res = createMockResponse();

        await expect(detectSyncController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedDetectSyncService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando una entidad tiene rol inválido', async () => {
        const req = createMockRequest({
            body: {
                entities: [
                    {
                        name: 'Juan Pérez',
                        description: 'Demandante principal',
                        alias: ['JP'],
                        rol: 'ROL_INVALIDO',
                        references: [
                            {
                                file_id: FILE_ID,
                                page: 3,
                            },
                        ],
                    },
                ],
            },
        });
        const res = createMockResponse();

        await expect(detectSyncController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedDetectSyncService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando detectSyncService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedDetectSyncService.mockRejectedValue(new Error('service failed'));

        await expect(detectSyncController(req, res)).rejects.toThrow('service failed');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});