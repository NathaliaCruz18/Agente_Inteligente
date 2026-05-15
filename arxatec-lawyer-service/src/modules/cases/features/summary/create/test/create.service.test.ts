import { AppError } from '../../../../../../utils';
import {
    CASES_SHARED_MESSAGES,
    CASES_SUMMARY_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import { createCaseSummary, findCaseById } from '../data/create.repository';
import type { CreateRequest } from '../domain/create.payload';
import { buildSummaryPayload } from '../utils';
import { createService } from '../presentation/create.service';

jest.mock('../../../../../../interceptors', () => ({
    axiosAssistantInstance: {
        post: jest.fn(),
    },
}));

jest.mock('../data/create.repository', () => ({
    createCaseSummary: jest.fn(),
    findCaseById: jest.fn(),
}));

jest.mock('../utils', () => ({
    buildSummaryPayload: jest.fn(),
}));

const mockedAssistantPost = jest.mocked(axiosAssistantInstance.post);
const mockedFindCaseById = jest.mocked(findCaseById);
const mockedCreateCaseSummary = jest.mocked(createCaseSummary);
const mockedBuildSummaryPayload = jest.mocked(buildSummaryPayload);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const USER_ID = '550e8400-e29b-41d4-a716-446655440020';
const SUMMARY_ID = '550e8400-e29b-41d4-a716-446655440030';

type FindCaseResult = Awaited<ReturnType<typeof findCaseById>>;
type CreatedSummary = Awaited<ReturnType<typeof createCaseSummary>>;

function buildRequest(): CreateRequest {
    return {
        case_id: CASE_ID,
    };
}

describe('create summary service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('genera resumen con assistant, lo guarda y retorna el summary id', async () => {
        const request = buildRequest();

        const foundCase: FindCaseResult = {
            id: CASE_ID,
        };

        const assistantPayload = {
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            tasks: [],
            notes: [],
            events: [],
        };

        const createdSummary: CreatedSummary = {
            id: SUMMARY_ID,
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Resumen generado por assistant',
            version: 1,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindCaseById.mockResolvedValue(foundCase);
        mockedBuildSummaryPayload.mockResolvedValue(assistantPayload);
        mockedAssistantPost.mockResolvedValue({
            data: {
                summary: '  Resumen generado por assistant  ',
            },
        });
        mockedCreateCaseSummary.mockResolvedValue(createdSummary);

        const result = await createService(request, WORKSPACE_ID, USER_ID);

        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedBuildSummaryPayload).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, USER_ID);

        expect(mockedAssistantPost).toHaveBeenCalledWith('/assistant/summary', assistantPayload);

        expect(mockedCreateCaseSummary).toHaveBeenCalledWith({
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Resumen generado por assistant',
        });

        expect(result).toBe(SUMMARY_ID);
    });

    it('lanza AppError 404 cuando el caso no existe en el workspace', async () => {
        mockedFindCaseById.mockResolvedValue(null);

        await expect(createService(buildRequest(), WORKSPACE_ID, USER_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedBuildSummaryPayload).not.toHaveBeenCalled();
        expect(mockedAssistantPost).not.toHaveBeenCalled();
        expect(mockedCreateCaseSummary).not.toHaveBeenCalled();
    });

    it('lanza AppError 502 cuando assistant retorna summary inválido', async () => {
        mockedFindCaseById.mockResolvedValue({
            id: CASE_ID,
        });

        mockedBuildSummaryPayload.mockResolvedValue({
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            tasks: [],
            notes: [],
            events: [],
        });

        mockedAssistantPost.mockResolvedValue({
            data: {
                summary: '',
            },
        });

        await expect(createService(buildRequest(), WORKSPACE_ID, USER_ID)).rejects.toMatchObject({
            message: CASES_SUMMARY_MESSAGES.SUMMARY_GENERATION_ERROR,
            statusCode: HttpStatusCodes.BAD_GATEWAY.code,
        } satisfies Partial<AppError>);

        expect(mockedCreateCaseSummary).not.toHaveBeenCalled();
    });

    it('lanza AppError 502 cuando falla buildSummaryPayload o assistant', async () => {
        mockedFindCaseById.mockResolvedValue({
            id: CASE_ID,
        });

        mockedBuildSummaryPayload.mockRejectedValue(new Error('payload failed'));

        await expect(createService(buildRequest(), WORKSPACE_ID, USER_ID)).rejects.toMatchObject({
            message: CASES_SUMMARY_MESSAGES.SUMMARY_GENERATION_ERROR,
            statusCode: HttpStatusCodes.BAD_GATEWAY.code,
        } satisfies Partial<AppError>);

        expect(mockedAssistantPost).not.toHaveBeenCalled();
        expect(mockedCreateCaseSummary).not.toHaveBeenCalled();
    });

    it('propaga error si falla createCaseSummary después de generar summary válido', async () => {
        mockedFindCaseById.mockResolvedValue({
            id: CASE_ID,
        });

        mockedBuildSummaryPayload.mockResolvedValue({
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            tasks: [],
            notes: [],
            events: [],
        });

        mockedAssistantPost.mockResolvedValue({
            data: {
                summary: 'Resumen válido',
            },
        });

        mockedCreateCaseSummary.mockRejectedValue(new Error('database failed'));

        await expect(createService(buildRequest(), WORKSPACE_ID, USER_ID)).rejects.toThrow(
            'database failed',
        );
    });
});