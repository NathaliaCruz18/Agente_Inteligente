import type { Request, Response } from 'express';

import { refineWithAnswersPromptController } from '../presentation/refine_with_answers.controller';
import { refineWithAnswersPromptService } from '../presentation/refine_with_answers.service';

import {
    buildHttpResponse,
    getAuthenticatedUser,
} from '../../../../../../utils';

import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../presentation/refine_with_answers.service', () => ({
    refineWithAnswersPromptService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedRefineWithAnswersPromptService = jest.mocked(refineWithAnswersPromptService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';

function createMockResponse(): Response {
    const response: Partial<Response> = {};

    response.status = jest.fn(() => response as Response);
    response.json = jest.fn(() => response as Response);

    return response as Response;
}

describe('refineWithAnswersPromptController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('refina la consulta con respuestas y responde con buildHttpResponse', async () => {
        const req = {
            body: {
                query: 'Me despidieron',
                questions: [
                    {
                        question: '¿En qué país ocurrió?',
                        answer: 'En Perú.',
                    },
                    {
                        question: '¿Qué buscas obtener?',
                        answer: 'Indemnización.',
                    },
                ],
            },
            path: '/assistant/prompt/refine-with-answers',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        const serviceResult = {
            query:
                'Necesito orientación legal sobre un despido ocurrido en Perú y quiero saber si puedo reclamar indemnización.',
        };

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: 'OK',
            description: ASSISTANT_MESSAGES.PROMPT_REFINE_WITH_ANSWERS_SUCCESSFULLY,
            path: req.path,
            timestamp: new Date('2026-01-01T00:00:00.000Z').toISOString(),
            data: serviceResult,
            meta: null,
        };

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        } as unknown as Awaited<ReturnType<typeof getAuthenticatedUser>>);

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedRefineWithAnswersPromptService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await refineWithAnswersPromptController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedRefineWithAnswersPromptService).toHaveBeenCalledWith(
            'Me despidieron',
            [
                {
                    question: '¿En qué país ocurrió?',
                    answer: 'En Perú.',
                },
                {
                    question: '¿Qué buscas obtener?',
                    answer: 'Indemnización.',
                },
            ],
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.PROMPT_REFINE_WITH_ANSWERS_SUCCESSFULLY,
            req.path,
            serviceResult,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('usa questions vacío cuando no se envía questions', async () => {
        const req = {
            body: {
                query: 'Quiero mejorar mi consulta',
            },
            path: '/assistant/prompt/refine-with-answers',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        const serviceResult = {
            query: 'Quiero mejorar mi consulta.',
        };

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: 'OK',
            description: ASSISTANT_MESSAGES.PROMPT_REFINE_WITH_ANSWERS_SUCCESSFULLY,
            path: req.path,
            timestamp: new Date('2026-01-01T00:00:00.000Z').toISOString(),
            data: serviceResult,
            meta: null,
        };

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        } as unknown as Awaited<ReturnType<typeof getAuthenticatedUser>>);

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedRefineWithAnswersPromptService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await refineWithAnswersPromptController(req, res);

        expect(mockedRefineWithAnswersPromptService).toHaveBeenCalledWith(
            'Quiero mejorar mi consulta',
            [],
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('lanza error de validación cuando query está vacío', async () => {
        const req = {
            body: {
                query: '   ',
                questions: [],
            },
            path: '/assistant/prompt/refine-with-answers',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        } as unknown as Awaited<ReturnType<typeof getAuthenticatedUser>>);

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        await expect(refineWithAnswersPromptController(req, res)).rejects.toThrow();

        expect(mockedRefineWithAnswersPromptService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza error de validación cuando una respuesta está vacía', async () => {
        const req = {
            body: {
                query: 'Consulta legal',
                questions: [
                    {
                        question: '¿Qué ocurrió?',
                        answer: '   ',
                    },
                ],
            },
            path: '/assistant/prompt/refine-with-answers',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        } as unknown as Awaited<ReturnType<typeof getAuthenticatedUser>>);

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        await expect(refineWithAnswersPromptController(req, res)).rejects.toThrow();

        expect(mockedRefineWithAnswersPromptService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});